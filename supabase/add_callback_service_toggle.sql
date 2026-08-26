-- Add callback_service_enabled toggle to estimator_config
ALTER TABLE public.estimator_config
ADD COLUMN IF NOT EXISTS callback_service_enabled boolean DEFAULT true;
