ALTER TABLE public.orders
  ADD COLUMN client_request_id uuid,
  ADD COLUMN provider_submission_status text,
  ADD COLUMN refunded_at timestamptz,
  ADD COLUMN failure_message text;

CREATE UNIQUE INDEX orders_user_client_request_unique ON public.orders(user_id, client_request_id) WHERE client_request_id IS NOT NULL;
ALTER TABLE public.orders ADD CONSTRAINT orders_quantity_positive CHECK (quantity > 0);
ALTER TABLE public.orders ADD CONSTRAINT orders_charge_nonnegative CHECK (total_charge >= 0 AND total_charge::text NOT IN ('NaN','Infinity','-Infinity'));
ALTER TABLE public.orders ADD CONSTRAINT orders_submission_state_valid CHECK (provider_submission_status IS NULL OR provider_submission_status IN ('Reserved','Submitting','Accepted','Rejected','Needs review'));

REVOKE UPDATE ON public.profiles FROM authenticated;
GRANT UPDATE(full_name, avatar_url) ON public.profiles TO authenticated;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_balance_nonnegative CHECK (balance >= 0 AND balance::text NOT IN ('NaN','Infinity','-Infinity'));

CREATE OR REPLACE FUNCTION public.reserve_order(_user uuid, _service uuid, _link text, _quantity integer, _request uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE existing public.orders%ROWTYPE; svc public.services%ROWTYPE; charge numeric; created boolean := false;
BEGIN
  IF _request IS NULL OR _user IS NULL OR _service IS NULL OR _quantity IS NULL OR _quantity <= 0 OR length(trim(coalesce(_link,''))) < 4 OR length(_link) > 500 THEN
    RAISE EXCEPTION 'Invalid order details';
  END IF;
  PERFORM pg_advisory_xact_lock(hashtext(_user::text || ':' || _request::text));
  SELECT * INTO existing FROM public.orders WHERE user_id=_user AND client_request_id=_request;
  IF FOUND THEN
    IF existing.service_id IS DISTINCT FROM _service OR existing.target_link IS DISTINCT FROM _link OR existing.quantity IS DISTINCT FROM _quantity THEN
      RAISE EXCEPTION 'This order request was already used for different details';
    END IF;
    RETURN jsonb_build_object('order',to_jsonb(existing),'newlyReserved',false);
  END IF;
  SELECT * INTO svc FROM public.services WHERE id=_service AND is_active=true AND deleted_at IS NULL AND coalesce(category,'') !~* 'deleted' AND coalesce(name,'') !~* 'deleted';
  IF NOT FOUND THEN RAISE EXCEPTION 'Service not available'; END IF;
  IF _quantity < svc.min_order OR _quantity > svc.max_order THEN RAISE EXCEPTION 'Quantity is outside the allowed range'; END IF;
  charge := round(svc.selling_rate * _quantity / CASE WHEN svc.min_order=1 AND svc.max_order=1 THEN 1 ELSE 1000 END);
  IF charge < 1 OR charge::text IN ('NaN','Infinity','-Infinity') THEN RAISE EXCEPTION 'Order total must be at least 1 Ks'; END IF;
  PERFORM public.adjust_balance(_user,-charge);
  INSERT INTO public.orders(user_id,service_id,service_name,target_link,quantity,total_charge,status,client_request_id,provider_submission_status)
  VALUES(_user,svc.id,svc.name,_link,_quantity,charge,'Pending',_request,'Reserved') RETURNING * INTO existing;
  created := true;
  RETURN jsonb_build_object('order',to_jsonb(existing),'newlyReserved',created);
END $$;

CREATE OR REPLACE FUNCTION public.claim_order_submission(_order uuid)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE claimed boolean := false;
BEGIN
  UPDATE public.orders SET provider_submission_status='Submitting' WHERE id=_order AND provider_submission_status='Reserved';
  GET DIAGNOSTICS claimed = ROW_COUNT;
  RETURN claimed;
END $$;

CREATE OR REPLACE FUNCTION public.complete_order_submission(_order uuid, _provider_id text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE result public.orders%ROWTYPE;
BEGIN
  UPDATE public.orders SET api_order_id=nullif(_provider_id,''),provider_submission_status='Accepted',status='Pending',failure_message=NULL
  WHERE id=_order AND provider_submission_status IN ('Submitting','Accepted') RETURNING * INTO result;
  IF NOT FOUND THEN RAISE EXCEPTION 'Order submission cannot be completed'; END IF;
  RETURN to_jsonb(result);
END $$;

CREATE OR REPLACE FUNCTION public.reject_order_and_refund(_order uuid, _message text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE result public.orders%ROWTYPE;
BEGIN
  SELECT * INTO result FROM public.orders WHERE id=_order FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Order not found'; END IF;
  IF result.provider_submission_status='Rejected' THEN RETURN to_jsonb(result); END IF;
  IF result.provider_submission_status NOT IN ('Submitting','Reserved') THEN RAISE EXCEPTION 'Only unaccepted orders can be refunded'; END IF;
  IF result.refunded_at IS NULL THEN PERFORM public.adjust_balance(result.user_id,result.total_charge); END IF;
  UPDATE public.orders SET provider_submission_status='Rejected',status='Refunded',refunded_at=coalesce(refunded_at,now()),failure_message=left(coalesce(_message,'Provider rejected the order'),500)
  WHERE id=_order RETURNING * INTO result;
  RETURN to_jsonb(result);
END $$;

CREATE OR REPLACE FUNCTION public.mark_order_needs_review(_order uuid, _message text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE result public.orders%ROWTYPE;
BEGIN
  UPDATE public.orders SET provider_submission_status='Needs review',status='Needs review',failure_message=left(coalesce(_message,'Provider response was unclear'),500)
  WHERE id=_order AND provider_submission_status IN ('Submitting','Reserved') RETURNING * INTO result;
  IF NOT FOUND THEN RAISE EXCEPTION 'Order submission cannot be marked for review'; END IF;
  RETURN to_jsonb(result);
END $$;

REVOKE ALL ON FUNCTION public.reserve_order(uuid,uuid,text,integer,uuid) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.claim_order_submission(uuid) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.complete_order_submission(uuid,text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.reject_order_and_refund(uuid,text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.mark_order_needs_review(uuid,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.reserve_order(uuid,uuid,text,integer,uuid) TO service_role;
GRANT EXECUTE ON FUNCTION public.claim_order_submission(uuid) TO service_role;
GRANT EXECUTE ON FUNCTION public.complete_order_submission(uuid,text) TO service_role;
GRANT EXECUTE ON FUNCTION public.reject_order_and_refund(uuid,text) TO service_role;
GRANT EXECUTE ON FUNCTION public.mark_order_needs_review(uuid,text) TO service_role;

CREATE OR REPLACE FUNCTION public.admin_dashboard() RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
 SELECT jsonb_build_object('revenue',coalesce((SELECT sum(total_charge) FROM public.orders WHERE provider_submission_status='Accepted' OR provider_submission_status IS NULL),0),'pendingTopups',(SELECT count(*) FROM public.topups WHERE status='Pending'),'orders',(SELECT count(*) FROM public.orders),'activeServices',(SELECT count(*) FROM public.services WHERE is_active AND deleted_at IS NULL));
$$;
REVOKE ALL ON FUNCTION public.admin_dashboard() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_dashboard() TO service_role;