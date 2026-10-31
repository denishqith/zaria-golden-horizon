ALTER TABLE public.services ADD COLUMN IF NOT EXISTS average_time text;
COMMENT ON COLUMN public.services.average_time IS 'Provider-reported average completion time; null when unavailable.';