-- Create application version config table
CREATE TABLE IF NOT EXISTS public.app_version_config (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  min_supported_version text DEFAULT '3.4',
  latest_version text DEFAULT '5.3',
  android_update_url text DEFAULT 'https://play.google.com/store/apps/details?id=com.vishkaraa.app',
  ios_update_url text DEFAULT 'https://apps.apple.com/app/id...',
  updated_at timestamp with time zone DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.app_version_config ENABLE ROW LEVEL SECURITY;

-- Setup select policy for everyone
CREATE POLICY "Allow public select for version configs"
ON public.app_version_config FOR SELECT
USING (true);

-- Setup modify policy for admin users
CREATE POLICY "Allow updates for admins"
ON public.app_version_config FOR ALL
USING (public.is_admin());

-- Insert default configurations row
INSERT INTO public.app_version_config (id, min_supported_version, latest_version)
VALUES ('00000000-0000-0000-0000-000000000002', '3.4', '5.3')
ON CONFLICT DO NOTHING;
