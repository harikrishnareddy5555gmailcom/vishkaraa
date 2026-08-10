-- Add ai_enabled column to estimator_config table
ALTER TABLE public.estimator_config
ADD COLUMN IF NOT EXISTS ai_enabled boolean DEFAULT true;
