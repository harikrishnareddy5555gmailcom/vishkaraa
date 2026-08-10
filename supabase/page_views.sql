-- Create page views table for visitor tracking
CREATE TABLE IF NOT EXISTS public.page_views (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  email text,
  page_path text NOT NULL,
  referrer text,
  user_agent text,
  ip_address text,
  created_at timestamp with time zone DEFAULT now()
);

-- Create index for faster querying by page path or date range
CREATE INDEX IF NOT EXISTS idx_page_views_created_at ON public.page_views(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_page_views_page_path ON public.page_views(page_path);

-- Enable RLS
ALTER TABLE public.page_views ENABLE ROW LEVEL SECURITY;

-- Allow selects only for admin and super_admin
CREATE POLICY "Allow select on page views for admins only"
ON public.page_views FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role IN ('admin', 'super_admin')
  )
);

-- Allow public insert (anyone can log page views)
CREATE POLICY "Allow public insert on page views"
ON public.page_views FOR INSERT
WITH CHECK (true);
