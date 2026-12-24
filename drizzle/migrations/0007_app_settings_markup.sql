-- Admin-editable markup percent. Apply in the Lovable Cloud / Supabase SQL
-- editor (or via Lovable) before using Admin -> Markup. Until applied, the
-- app falls back to 30% and saving a new markup reports it is unavailable.
CREATE TABLE IF NOT EXISTS public.app_settings (
  key text PRIMARY KEY,
  value numeric NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.app_settings TO service_role;
ALTER TABLE public.app_settings ENABLE ROW LEVEL SECURITY;
-- No anon/authenticated policies: only the service role (server functions) reads/writes.
INSERT INTO public.app_settings (key, value) VALUES ('markup_percent', 30)
ON CONFLICT (key) DO NOTHING;

CREATE OR REPLACE FUNCTION public.enforce_service_markup() RETURNS trigger
LANGUAGE plpgsql SET search_path=public AS $$
DECLARE pct numeric;
BEGIN
  SELECT value INTO pct FROM public.app_settings WHERE key = 'markup_percent';
  NEW.selling_rate := round(NEW.original_rate * (1 + coalesce(pct, 30) / 100));
  RETURN NEW;
END $$;
-- Trigger services_enforce_markup from migration 0006 keeps using this function.
