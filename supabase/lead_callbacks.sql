-- Create lead callbacks table for guest phone number requests
CREATE TABLE IF NOT EXISTS public.lead_callbacks (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  phone text NOT NULL,
  email text,
  page_url text,
  admin_notes text DEFAULT '',
  status text DEFAULT 'pending', -- 'pending', 'called', 'no_answer', 'completed', 'cancelled'
  reminder_at timestamp with time zone,
  reminder_sent boolean DEFAULT false,
  created_at timestamp with time zone DEFAULT now()
);

-- Index to optimize querying pending and scheduled reminders
CREATE INDEX IF NOT EXISTS idx_lead_callbacks_status ON public.lead_callbacks(status);
CREATE INDEX IF NOT EXISTS idx_lead_callbacks_reminder ON public.lead_callbacks(reminder_at) WHERE reminder_sent = false;

-- Enable RLS
ALTER TABLE public.lead_callbacks ENABLE ROW LEVEL SECURITY;

-- Allow select/read access only to admins
CREATE POLICY "Allow select on lead callbacks for admins only"
ON public.lead_callbacks FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role IN ('admin', 'super_admin')
  )
);

-- Allow updates (notes, status, reminders) only for admins
CREATE POLICY "Allow update on lead callbacks for admins only"
ON public.lead_callbacks FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role IN ('admin', 'super_admin')
  )
);

-- Allow delete only for admins
CREATE POLICY "Allow delete on lead callbacks for admins only"
ON public.lead_callbacks FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role IN ('admin', 'super_admin')
  )
);

-- Allow public insert (anyone can request a callback)
CREATE POLICY "Allow public insert on lead callbacks"
ON public.lead_callbacks FOR INSERT
WITH CHECK (true);
