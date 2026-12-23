CREATE OR REPLACE FUNCTION public.enforce_service_markup() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$ BEGIN NEW.selling_rate := round(NEW.original_rate * 1.30); RETURN NEW; END $$;
CREATE TRIGGER services_enforce_markup BEFORE INSERT OR UPDATE OF original_rate,selling_rate ON public.services FOR EACH ROW EXECUTE FUNCTION public.enforce_service_markup();
CREATE OR REPLACE FUNCTION public.validate_topup_submission() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$ BEGIN
IF NEW.amount < 1000 OR NEW.amount::text IN ('NaN','Infinity','-Infinity') THEN RAISE EXCEPTION 'Minimum top-up is 1,000 Ks'; END IF;
PERFORM pg_advisory_xact_lock(hashtext(NEW.user_id::text || ':' || NEW.amount::text || ':' || NEW.transaction_last_6_digits));
IF EXISTS (SELECT 1 FROM public.topups WHERE user_id=NEW.user_id AND amount=NEW.amount AND transaction_last_6_digits=NEW.transaction_last_6_digits AND status='Pending') THEN RAISE EXCEPTION 'A pending top-up with this amount and transaction ID already exists'; END IF;
RETURN NEW; END $$;
CREATE TRIGGER topups_validate_submission BEFORE INSERT ON public.topups FOR EACH ROW EXECUTE FUNCTION public.validate_topup_submission();