-- =====================================================================
-- VISHKARAA DATABASE SECURITY SCHEMAS & POLICIES (SQL)
--
-- Instructions: Copy and run this script in your Supabase SQL Editor
-- (https://supabase.com -> Project -> SQL Editor -> New Query).
-- =====================================================================

-- ── 1. ENABLE ROW LEVEL SECURITY (RLS) ──────────────────────────────
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_milestones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_feature_changes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_updates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pricing_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blogs ENABLE ROW LEVEL SECURITY;


-- ── 2. CREATE HELPER FUNCTION FOR ROLE CHECK ────────────────────────
-- Helper to identify if the current user is an admin or super_admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean SECURITY DEFINER AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role IN ('admin', 'super_admin')
  );
END;
$$ LANGUAGE plpgsql;


-- ── 3. POLICIES FOR 'profiles' TABLE ────────────────────────────────
-- Users can view and update their own profiles.
-- Admins can view and manage all profiles.

CREATE POLICY "Allow select on profiles for owner or admin"
ON public.profiles FOR SELECT
USING (auth.uid() = id OR public.is_admin());

CREATE POLICY "Allow update on profiles for owner or admin"
ON public.profiles FOR UPDATE
USING (auth.uid() = id OR public.is_admin())
WITH CHECK (public.is_admin() OR (auth.uid() = id AND role = 'user'));

CREATE POLICY "Allow insert on profiles during signup"
ON public.profiles FOR INSERT
WITH CHECK (auth.uid() = id AND (role = 'user' OR role IS NULL));

CREATE POLICY "Allow delete on profiles for admin only"
ON public.profiles FOR DELETE
USING (public.is_admin());


-- ── 4. POLICIES FOR 'pricing_plans' TABLE ────────────────────────────
-- Publicly readable by anyone. Write access restricted to admin.

CREATE POLICY "Allow public read on pricing plans"
ON public.pricing_plans FOR SELECT
USING (true);

CREATE POLICY "Allow write operations on pricing plans for admins"
ON public.pricing_plans FOR ALL
USING (public.is_admin());


-- ── 5. POLICIES FOR 'blogs' TABLE ───────────────────────────────────
-- Publicly readable by anyone if published. Write access restricted to admin.

CREATE POLICY "Allow public read on published blogs"
ON public.blogs FOR SELECT
USING (published = true OR public.is_admin());

CREATE POLICY "Allow write operations on blogs for admins"
ON public.blogs FOR ALL
USING (public.is_admin());


-- ── 6. POLICIES FOR 'inquiries' TABLE ───────────────────────────────
-- Clients can read and write their own inquiries.
-- Admins can manage all inquiries.

CREATE POLICY "Allow insert on inquiries for visitors"
ON public.inquiries FOR INSERT
WITH CHECK (true); -- Anyone can submit a contact form

CREATE POLICY "Allow select on inquiries for owner or admin"
ON public.inquiries FOR SELECT
USING (auth.uid() = user_id OR email = auth.jwt()->>'email' OR public.is_admin());

CREATE POLICY "Allow update/delete on inquiries for admin only"
ON public.inquiries FOR ALL
USING (public.is_admin());


-- ── 7. POLICIES FOR 'projects' TABLE ────────────────────────────────
-- Clients can view their assigned projects.
-- Admins have full access.

CREATE POLICY "Allow select on projects for assigned user or admin"
ON public.projects FOR SELECT
USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "Allow write operations on projects for admin only"
ON public.projects FOR ALL
USING (public.is_admin());


-- ── 8. POLICIES FOR PROJECT CHILD TABLES ────────────────────────────
-- (payments, milestones, feature_changes, messages)
-- Authorized users of the parent project can view these details.
-- Admins can perform all database actions.

-- A. Payments
CREATE POLICY "Allow select on payments for project client or admin"
ON public.project_payments FOR SELECT
USING (
  EXISTS (SELECT 1 FROM public.projects WHERE id = project_id AND user_id = auth.uid()) 
  OR public.is_admin()
);

CREATE POLICY "Allow write on payments for admin only"
ON public.project_payments FOR ALL
USING (public.is_admin());

-- B. Milestones
CREATE POLICY "Allow select on milestones for project client or admin"
ON public.project_milestones FOR SELECT
USING (
  EXISTS (SELECT 1 FROM public.projects WHERE id = project_id AND user_id = auth.uid()) 
  OR public.is_admin()
);

CREATE POLICY "Allow write on milestones for admin only"
ON public.project_milestones FOR ALL
USING (public.is_admin());

-- C. Feature Changes
CREATE POLICY "Allow select on feature changes for project client or admin"
ON public.project_feature_changes FOR SELECT
USING (
  EXISTS (SELECT 1 FROM public.projects WHERE id = project_id AND user_id = auth.uid()) 
  OR public.is_admin()
);

CREATE POLICY "Allow update on feature changes for client or admin"
ON public.project_feature_changes FOR UPDATE
USING (
  EXISTS (SELECT 1 FROM public.projects WHERE id = project_id AND user_id = auth.uid()) 
  OR public.is_admin()
);

CREATE POLICY "Allow write on feature changes for admin only"
ON public.project_feature_changes FOR ALL
USING (public.is_admin());

-- D. Project Messages (Live Chat)
CREATE POLICY "Allow select on messages for project client or admin"
ON public.project_messages FOR SELECT
USING (
  EXISTS (SELECT 1 FROM public.projects WHERE id = project_id AND user_id = auth.uid()) 
  OR public.is_admin()
);

CREATE POLICY "Allow insert on messages for project client or admin"
ON public.project_messages FOR INSERT
WITH CHECK (
  EXISTS (SELECT 1 FROM public.projects WHERE id = project_id AND user_id = auth.uid()) 
  OR public.is_admin()
);

CREATE POLICY "Allow update on messages for project client or admin"
ON public.project_messages FOR UPDATE
USING (
  EXISTS (SELECT 1 FROM public.projects WHERE id = project_id AND user_id = auth.uid()) 
  OR public.is_admin()
);


-- E. Project Updates
CREATE POLICY "Allow select on project updates for project client or admin"
ON public.project_updates FOR SELECT
USING (
  EXISTS (SELECT 1 FROM public.projects WHERE id = project_id AND user_id = auth.uid()) 
  OR public.is_admin()
);

CREATE POLICY "Allow write on project updates for admin only"
ON public.project_updates FOR ALL
USING (public.is_admin());


-- ── 9. POLICIES FOR 'activity_logs' TABLE ────────────────────────────
-- Only admins can write or view activity logs.

CREATE POLICY "Allow access to activity logs for admins only"
ON public.activity_logs FOR ALL
USING (public.is_admin());


-- ── 10. POLICIES & SCHEMA FOR 'project_reminders' TABLE ──────────────

CREATE TABLE IF NOT EXISTS public.project_reminders (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id uuid REFERENCES public.projects(id) ON DELETE CASCADE,
  user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  due_date timestamp with time zone,
  is_completed boolean DEFAULT false,
  created_at timestamp with time zone DEFAULT now()
);

ALTER TABLE public.project_reminders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow select on reminders for owner or admin"
ON public.project_reminders FOR SELECT
USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "Allow insert on reminders for owner or admin"
ON public.project_reminders FOR INSERT
WITH CHECK (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "Allow update/delete on reminders for owner or admin"
ON public.project_reminders FOR ALL
USING (auth.uid() = user_id OR public.is_admin());

-- Alter projects table to add pricing lock column
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS price_locked boolean DEFAULT false;

-- ── 11. ESTIMATOR CONFIGURATION ──────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.estimator_config (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  landing_price text DEFAULT '15000-30000',
  web_app_price text DEFAULT '50000-80000',
  mobile_app_price text DEFAULT '80000-120000',
  startup_multiplier numeric DEFAULT 1.0,
  growing_multiplier numeric DEFAULT 1.3,
  enterprise_multiplier numeric DEFAULT 1.8,
  auth_price numeric DEFAULT 10000,
  payment_price numeric DEFAULT 15000,
  admin_price numeric DEFAULT 20000,
  chat_price numeric DEFAULT 12000,
  offer_discount_pct numeric DEFAULT 0,
  show_range boolean DEFAULT true,
  price_locked boolean DEFAULT false,
  updated_at timestamp with time zone DEFAULT now()
);

ALTER TABLE public.estimator_config ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow read access to estimator config for anyone"
ON public.estimator_config FOR SELECT
USING (true);

CREATE POLICY "Allow write access to estimator config for admin"
ON public.estimator_config FOR ALL
USING (public.is_admin());

INSERT INTO public.estimator_config (id) VALUES ('00000000-0000-0000-0000-000000000001') ON CONFLICT DO NOTHING;

-- Type alterations for range inputs compatibility
ALTER TABLE public.estimator_config ALTER COLUMN landing_price TYPE text;
ALTER TABLE public.estimator_config ALTER COLUMN web_app_price TYPE text;
ALTER TABLE public.estimator_config ALTER COLUMN mobile_app_price TYPE text;
