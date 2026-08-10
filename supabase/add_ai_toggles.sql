-- Add AI toggles to estimator_config table
ALTER TABLE public.estimator_config
ADD COLUMN IF NOT EXISTS ai_enabled_admin boolean DEFAULT true,
ADD COLUMN IF NOT EXISTS ai_enabled_public boolean DEFAULT false;
