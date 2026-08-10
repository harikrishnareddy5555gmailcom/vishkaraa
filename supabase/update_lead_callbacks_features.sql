-- Schema enhancement for Lead Callbacks CRM features & Mail Scheduler

ALTER TABLE public.lead_callbacks 
ADD COLUMN IF NOT EXISTS priority text DEFAULT 'medium',
ADD COLUMN IF NOT EXISTS call_outcome text DEFAULT '',
ADD COLUMN IF NOT EXISTS scheduled_email_subject text DEFAULT '',
ADD COLUMN IF NOT EXISTS scheduled_email_body text DEFAULT '',
ADD COLUMN IF NOT EXISTS scheduled_email_to text DEFAULT 'admin',
ADD COLUMN IF NOT EXISTS last_contacted_at timestamp with time zone;

-- Index for priority filtering
CREATE INDEX IF NOT EXISTS idx_lead_callbacks_priority ON public.lead_callbacks(priority);
