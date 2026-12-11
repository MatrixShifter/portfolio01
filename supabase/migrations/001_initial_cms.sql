-- ============================================================================
-- 001_initial_cms.sql — Personal Portfolio CMS & Admin Foundation
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. Shared updated_at Trigger Helper
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
BEGIN
  NEW.updated_at = timezone('utc', now());
  RETURN NEW;
END;
$$;

-- ----------------------------------------------------------------------------
-- 2. Admin Users & Secure Admin Check Helper
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.admin_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL UNIQUE,
  role text NOT NULL DEFAULT 'admin' CHECK (role IN ('admin')),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users au
    WHERE au.user_id = auth.uid()
  );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO anon, authenticated;

-- ----------------------------------------------------------------------------
-- 3. Site Settings (Singleton / Config)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.site_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  site_title text NOT NULL,
  site_description text NOT NULL,
  logo_text text NOT NULL DEFAULT 'V.',
  brand_name text NOT NULL DEFAULT 'Vinoth V',
  logo_url text,
  favicon_url text,
  seo_title text NOT NULL,
  seo_description text NOT NULL,
  og_image_url text,
  github_url text NOT NULL,
  github_display text NOT NULL,
  linkedin_url text NOT NULL,
  linkedin_display text NOT NULL,
  leetcode_url text NOT NULL,
  leetcode_display text NOT NULL,
  email text NOT NULL,
  location text NOT NULL,
  availability_status text NOT NULL DEFAULT 'Building Products · Business · AI',
  footer_text text NOT NULL DEFAULT 'Vinoth V. Built with precision.',
  copyright_year integer NOT NULL DEFAULT 2026 CHECK (copyright_year >= 2020 AND copyright_year <= 2100),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TRIGGER trg_site_settings_updated_at
  BEFORE UPDATE ON public.site_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 4. Home Content
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.home_content (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  eyebrow text NOT NULL,
  headline_prefix text NOT NULL,
  headline_highlight text NOT NULL,
  description text NOT NULL,
  primary_cta_label text NOT NULL,
  primary_cta_url text NOT NULL,
  secondary_cta_label text NOT NULL,
  secondary_cta_url text NOT NULL,
  scroll_label text NOT NULL DEFAULT 'Scroll to explore',
  availability_label text,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_home_content_status ON public.home_content(status);

CREATE TRIGGER trg_home_content_updated_at
  BEFORE UPDATE ON public.home_content
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 5. About Content & About Skill Cards
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.about_content (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  eyebrow text NOT NULL DEFAULT 'ABOUT ME',
  heading_prefix text NOT NULL DEFAULT 'I''m',
  heading_highlight text NOT NULL DEFAULT 'Vinoth V',
  name text NOT NULL DEFAULT 'Vinoth V',
  intro_text text NOT NULL,
  biography text,
  portrait_url text,
  portrait_alt text NOT NULL DEFAULT 'Vinoth V',
  portrait_position text NOT NULL DEFAULT 'center',
  status_badge_label text NOT NULL DEFAULT 'Building',
  status_badge_subtext text NOT NULL DEFAULT 'Products · Business · AI',
  info_education_title text NOT NULL,
  info_education_subtitle text NOT NULL,
  info_builder_title text NOT NULL,
  info_builder_subtitle text NOT NULL,
  info_goal_title text NOT NULL,
  info_goal_subtitle text NOT NULL,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_about_content_status ON public.about_content(status);

CREATE TRIGGER trg_about_content_updated_at
  BEFORE UPDATE ON public.about_content
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.about_cards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  icon_name text NOT NULL DEFAULT 'Code2',
  display_order integer NOT NULL DEFAULT 0,
  is_visible boolean NOT NULL DEFAULT true,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_about_cards_status_order ON public.about_cards(status, display_order);

CREATE TRIGGER trg_about_cards_updated_at
  BEFORE UPDATE ON public.about_cards
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 6. Projects & Project Gallery Images
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text NOT NULL UNIQUE,
  subtitle text NOT NULL,
  short_description text NOT NULL,
  full_description text,
  category text NOT NULL CHECK (category IN ('Products', 'Client Work', 'Hackathons')),
  cover_image_url text,
  cover_image_alt text,
  technologies text[] NOT NULL DEFAULT '{}',
  features text[] NOT NULL DEFAULT '{}',
  github_url text,
  live_demo_url text,
  case_study_url text,
  start_date text,
  completion_date text,
  is_featured boolean NOT NULL DEFAULT false,
  display_order integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_projects_status_order ON public.projects(status, display_order);
CREATE INDEX IF NOT EXISTS idx_projects_category ON public.projects(category);

CREATE TRIGGER trg_projects_updated_at
  BEFORE UPDATE ON public.projects
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.project_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  image_url text NOT NULL,
  alt_text text NOT NULL DEFAULT '',
  display_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_project_images_project_order ON public.project_images(project_id, display_order);

-- ----------------------------------------------------------------------------
-- 7. Experiences
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.experiences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  period_label text NOT NULL,
  role_title text NOT NULL,
  organization text NOT NULL,
  organization_logo_url text,
  cover_image_url text,
  employment_type text,
  start_date text,
  end_date text,
  is_current boolean NOT NULL DEFAULT true,
  location text,
  description text NOT NULL,
  responsibilities text[] NOT NULL DEFAULT '{}',
  technologies text[] NOT NULL DEFAULT '{}',
  icon_type text NOT NULL DEFAULT 'briefcase' CHECK (icon_type IN ('briefcase', 'code', 'education')),
  external_link text,
  display_order integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_experiences_status_order ON public.experiences(status, display_order);

CREATE TRIGGER trg_experiences_updated_at
  BEFORE UPDATE ON public.experiences
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 8. Now Content, Activities & Secondary Cards
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.now_content (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  eyebrow text NOT NULL DEFAULT 'NOW',
  heading_prefix text NOT NULL DEFAULT 'What I''m',
  heading_highlight text NOT NULL DEFAULT 'Working On',
  heading_suffix text NOT NULL DEFAULT 'Now.',
  subtitle text NOT NULL,
  main_focus_badge text NOT NULL DEFAULT 'Main Focus',
  main_focus_title text NOT NULL,
  main_focus_description text NOT NULL,
  main_focus_logo_url text,
  main_focus_tags text[] NOT NULL DEFAULT '{}',
  main_focus_link text NOT NULL DEFAULT '#projects',
  secondary_section_label text NOT NULL DEFAULT 'ALSO WORKING ON',
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_now_content_status ON public.now_content(status);

CREATE TRIGGER trg_now_content_updated_at
  BEFORE UPDATE ON public.now_content
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.now_activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  icon_name text NOT NULL DEFAULT 'Code2',
  activity_status text NOT NULL DEFAULT 'Ongoing',
  display_order integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_now_activities_status_order ON public.now_activities(status, display_order);

CREATE TRIGGER trg_now_activities_updated_at
  BEFORE UPDATE ON public.now_activities
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.now_cards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  icon_name text NOT NULL DEFAULT 'Laptop',
  image_url text,
  link_url text,
  is_visible boolean NOT NULL DEFAULT true,
  display_order integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_now_cards_status_order ON public.now_cards(status, display_order);

CREATE TRIGGER trg_now_cards_updated_at
  BEFORE UPDATE ON public.now_cards
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 9. Contact Content
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.contact_content (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  eyebrow text NOT NULL DEFAULT '/ CONTACT',
  heading_prefix text NOT NULL DEFAULT 'Let''s Build Something',
  heading_highlight text NOT NULL DEFAULT 'Together.',
  description text NOT NULL,
  card1_title text NOT NULL DEFAULT 'Build Products',
  card1_description text NOT NULL DEFAULT 'From idea to launch',
  card2_title text NOT NULL DEFAULT 'Collaborate',
  card2_description text NOT NULL DEFAULT 'Projects, clients or ideas',
  form_heading text NOT NULL DEFAULT 'Send a Message',
  submit_button_label text NOT NULL DEFAULT 'Send Message',
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_contact_content_status ON public.contact_content(status);

CREATE TRIGGER trg_contact_content_updated_at
  BEFORE UPDATE ON public.contact_content
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 10. Media Library & Reference Protection Helper
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.media_assets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  file_name text NOT NULL,
  storage_path text NOT NULL UNIQUE,
  public_url text NOT NULL,
  category text NOT NULL DEFAULT 'General' CHECK (category IN ('Profile', 'Projects', 'Experience', 'Now', 'Branding', 'General')),
  alt_text text NOT NULL DEFAULT '',
  mime_type text NOT NULL CHECK (mime_type IN ('image/jpeg', 'image/png', 'image/webp', 'image/avif')),
  size_bytes bigint NOT NULL CHECK (size_bytes > 0 AND size_bytes <= 5242880),
  uploaded_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_media_assets_category ON public.media_assets(category);

CREATE TRIGGER trg_media_assets_updated_at
  BEFORE UPDATE ON public.media_assets
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE OR REPLACE FUNCTION public.is_media_asset_referenced(target_url text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT
    EXISTS (SELECT 1 FROM public.site_settings WHERE logo_url = target_url OR favicon_url = target_url OR og_image_url = target_url)
    OR EXISTS (SELECT 1 FROM public.about_content WHERE portrait_url = target_url)
    OR EXISTS (SELECT 1 FROM public.projects WHERE cover_image_url = target_url)
    OR EXISTS (SELECT 1 FROM public.project_images WHERE image_url = target_url)
    OR EXISTS (SELECT 1 FROM public.experiences WHERE organization_logo_url = target_url OR cover_image_url = target_url)
    OR EXISTS (SELECT 1 FROM public.now_content WHERE main_focus_logo_url = target_url)
    OR EXISTS (SELECT 1 FROM public.now_cards WHERE image_url = target_url);
$$;

REVOKE ALL ON FUNCTION public.is_media_asset_referenced(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_media_asset_referenced(text) TO authenticated;

-- ----------------------------------------------------------------------------
-- 11. Content Revisions (Audit Trail)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.content_revisions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  table_name text NOT NULL,
  record_id uuid NOT NULL,
  action text NOT NULL CHECK (action IN ('create', 'update', 'publish', 'unpublish', 'archive', 'delete')),
  changed_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  snapshot jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_content_revisions_table_record ON public.content_revisions(table_name, record_id);
CREATE INDEX IF NOT EXISTS idx_content_revisions_created_at ON public.content_revisions(created_at DESC);

-- ----------------------------------------------------------------------------
-- 12. Row Level Security (RLS) Policies
-- ----------------------------------------------------------------------------
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.home_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.about_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.about_cards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.experiences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.now_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.now_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.now_cards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.content_revisions ENABLE ROW LEVEL SECURITY;

-- admin_users: read-only for authenticated admins (modifications via SQL / service role only)
CREATE POLICY "admin_users_select_admin" ON public.admin_users
  FOR SELECT TO authenticated
  USING (public.is_admin());

-- site_settings: public read, admin write
CREATE POLICY "site_settings_select_public" ON public.site_settings
  FOR SELECT TO anon, authenticated
  USING (true);

CREATE POLICY "site_settings_admin_all" ON public.site_settings
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- home_content
CREATE POLICY "home_content_select_published" ON public.home_content
  FOR SELECT TO anon, authenticated
  USING (status = 'published' OR public.is_admin());

CREATE POLICY "home_content_admin_write" ON public.home_content
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- about_content
CREATE POLICY "about_content_select_published" ON public.about_content
  FOR SELECT TO anon, authenticated
  USING (status = 'published' OR public.is_admin());

CREATE POLICY "about_content_admin_write" ON public.about_content
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- about_cards
CREATE POLICY "about_cards_select_published" ON public.about_cards
  FOR SELECT TO anon, authenticated
  USING ((status = 'published' AND is_visible = true) OR public.is_admin());

CREATE POLICY "about_cards_admin_write" ON public.about_cards
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- projects
CREATE POLICY "projects_select_published" ON public.projects
  FOR SELECT TO anon, authenticated
  USING (status = 'published' OR public.is_admin());

CREATE POLICY "projects_admin_write" ON public.projects
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- project_images (visible publicly only when parent project is published)
CREATE POLICY "project_images_select_published" ON public.project_images
  FOR SELECT TO anon, authenticated
  USING (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.projects p
      WHERE p.id = project_id AND p.status = 'published'
    )
  );

CREATE POLICY "project_images_admin_write" ON public.project_images
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- experiences
CREATE POLICY "experiences_select_published" ON public.experiences
  FOR SELECT TO anon, authenticated
  USING (status = 'published' OR public.is_admin());

CREATE POLICY "experiences_admin_write" ON public.experiences
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- now_content
CREATE POLICY "now_content_select_published" ON public.now_content
  FOR SELECT TO anon, authenticated
  USING (status = 'published' OR public.is_admin());

CREATE POLICY "now_content_admin_write" ON public.now_content
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- now_activities
CREATE POLICY "now_activities_select_published" ON public.now_activities
  FOR SELECT TO anon, authenticated
  USING (status = 'published' OR public.is_admin());

CREATE POLICY "now_activities_admin_write" ON public.now_activities
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- now_cards
CREATE POLICY "now_cards_select_published" ON public.now_cards
  FOR SELECT TO anon, authenticated
  USING ((status = 'published' AND is_visible = true) OR public.is_admin());

CREATE POLICY "now_cards_admin_write" ON public.now_cards
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- contact_content
CREATE POLICY "contact_content_select_published" ON public.contact_content
  FOR SELECT TO anon, authenticated
  USING (status = 'published' OR public.is_admin());

CREATE POLICY "contact_content_admin_write" ON public.contact_content
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- media_assets (prevent deletion if referenced by content)
CREATE POLICY "media_assets_select_public" ON public.media_assets
  FOR SELECT TO anon, authenticated
  USING (true);

CREATE POLICY "media_assets_admin_insert" ON public.media_assets
  FOR INSERT TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "media_assets_admin_update" ON public.media_assets
  FOR UPDATE TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "media_assets_admin_delete" ON public.media_assets
  FOR DELETE TO authenticated
  USING (public.is_admin() AND NOT public.is_media_asset_referenced(public_url));

-- content_revisions (admin-only audit log)
CREATE POLICY "content_revisions_admin_select" ON public.content_revisions
  FOR SELECT TO authenticated
  USING (public.is_admin());

CREATE POLICY "content_revisions_admin_insert" ON public.content_revisions
  FOR INSERT TO authenticated
  WITH CHECK (public.is_admin());

-- ----------------------------------------------------------------------------
-- 13. Supabase Storage Bucket: portfolio-media
-- ----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'portfolio-media',
  'portfolio-media',
  true,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

CREATE POLICY "portfolio_media_public_read" ON storage.objects
  FOR SELECT TO anon, authenticated
  USING (bucket_id = 'portfolio-media');

CREATE POLICY "portfolio_media_admin_insert" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'portfolio-media' AND public.is_admin());

CREATE POLICY "portfolio_media_admin_update" ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'portfolio-media' AND public.is_admin())
  WITH CHECK (bucket_id = 'portfolio-media' AND public.is_admin());

CREATE POLICY "portfolio_media_admin_delete" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'portfolio-media' AND public.is_admin());
