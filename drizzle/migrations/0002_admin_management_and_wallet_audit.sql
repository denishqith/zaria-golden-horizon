ALTER TABLE public.services ADD COLUMN IF NOT EXISTS admin_customized boolean NOT NULL DEFAULT false;
ALTER TABLE public.services ADD COLUMN IF NOT EXISTS deleted_at timestamptz;
CREATE SEQUENCE IF NOT EXISTS public.manual_service_ids AS integer INCREMENT BY -1 MINVALUE -2147483648 MAXVALUE -1 START WITH -1;
ALTER TABLE public.services ALTER COLUMN api_service_id SET DEFAULT nextval('public.manual_service_ids');
GRANT USAGE, SELECT ON SEQUENCE public.manual_service_ids TO service_role;
CREATE TABLE public.wallet_adjustments (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL REFERENCES public.profiles(id),
 admin_id uuid NOT NULL,
 amount numeric NOT NULL,
 balance_after numeric NOT NULL,
 note text NOT NULL DEFAULT '',
 topup_id uuid REFERENCES public.topups(id),
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.wallet_adjustments TO authenticated;
GRANT ALL ON public.wallet_adjustments TO service_role;
ALTER TABLE public.wallet_adjustments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read wallet history" ON public.wallet_adjustments FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE OR REPLACE FUNCTION public.admin_adjust_wallet(_user uuid, _delta numeric, _admin uuid, _note text DEFAULT '') RETURNS numeric LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE nb numeric;
BEGIN
 IF NOT public.has_role(_admin, 'admin') THEN RAISE EXCEPTION 'Admins only'; END IF;
 IF _delta IS NULL OR _delta = 0 OR _delta::text IN ('NaN','Infinity','-Infinity') THEN RAISE EXCEPTION 'Enter a nonzero finite amount'; END IF;
 nb := public.adjust_balance(_user, _delta);
 INSERT INTO public.wallet_adjustments(user_id,admin_id,amount,balance_after,note) VALUES (_user,_admin,_delta,nb,coalesce(_note,''));
 RETURN nb;
END $$;
REVOKE ALL ON FUNCTION public.admin_adjust_wallet(uuid,numeric,uuid,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_adjust_wallet(uuid,numeric,uuid,text) TO service_role;
CREATE OR REPLACE FUNCTION public.admin_review_topup(_id uuid, _approve boolean, _admin uuid) RETURNS numeric LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE t public.topups%ROWTYPE; nb numeric;
BEGIN
 IF NOT public.has_role(_admin, 'admin') THEN RAISE EXCEPTION 'Admins only'; END IF;
 SELECT * INTO t FROM public.topups WHERE id=_id FOR UPDATE;
 IF NOT FOUND OR t.status <> 'Pending' THEN RAISE EXCEPTION 'Top-up already reviewed'; END IF;
 IF _approve THEN
  IF t.amount <= 0 THEN RAISE EXCEPTION 'Invalid top-up amount'; END IF;
  nb := public.adjust_balance(t.user_id,t.amount);
  INSERT INTO public.wallet_adjustments(user_id,admin_id,amount,balance_after,note,topup_id) VALUES (t.user_id,_admin,t.amount,nb,'Top-up approved',t.id);
 END IF;
 UPDATE public.topups SET status=CASE WHEN _approve THEN 'Approved' ELSE 'Rejected' END WHERE id=_id;
 RETURN nb;
END $$;
REVOKE ALL ON FUNCTION public.admin_review_topup(uuid,boolean,uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_review_topup(uuid,boolean,uuid) TO service_role;
CREATE OR REPLACE FUNCTION public.admin_dashboard() RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
 SELECT jsonb_build_object('revenue',coalesce((SELECT sum(total_charge) FROM public.orders),0),'pendingTopups',(SELECT count(*) FROM public.topups WHERE status='Pending'),'orders',(SELECT count(*) FROM public.orders),'activeServices',(SELECT count(*) FROM public.services WHERE is_active AND deleted_at IS NULL));
$$;
REVOKE ALL ON FUNCTION public.admin_dashboard() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_dashboard() TO service_role;
CREATE OR REPLACE FUNCTION public.handle_new_user() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
 PERFORM pg_advisory_xact_lock(18402951);
 INSERT INTO public.profiles(id,email,full_name,avatar_url) VALUES (new.id,new.email,coalesce(new.raw_user_meta_data->>'full_name',new.raw_user_meta_data->>'name'),new.raw_user_meta_data->>'avatar_url');
 INSERT INTO public.user_roles(user_id,role) VALUES (new.id,'user');
 IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE id <> new.id) THEN INSERT INTO public.user_roles(user_id,role) VALUES (new.id,'admin'); END IF;
 RETURN new;
END $$;