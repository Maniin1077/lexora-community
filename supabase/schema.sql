-- ═══════════════════════════════════════════════════════════════
-- LEXORA COMMUNITY — Supabase Database Schema
-- Run this in your Supabase SQL Editor (Dashboard → SQL Editor)
-- ═══════════════════════════════════════════════════════════════

-- ─── Enable required extensions ──────────────────────────────
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─── Enums ───────────────────────────────────────────────────
DO $$ BEGIN
  CREATE TYPE user_role AS ENUM ('permanent_owner', 'owner', 'admin', 'user');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- ─── Profiles ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.profiles (
  id                UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  full_name         TEXT NOT NULL DEFAULT '',
  email             TEXT NOT NULL DEFAULT '',
  avatar_url        TEXT,
  bio               TEXT,
  role              user_role NOT NULL DEFAULT 'user',
  linkedin_url      TEXT,
  college           TEXT,
  course            TEXT,
  year_of_study     TEXT,
  member_title      TEXT,
  is_founding_member BOOLEAN NOT NULL DEFAULT FALSE,
  is_core_member    BOOLEAN NOT NULL DEFAULT FALSE,
  is_featured       BOOLEAN NOT NULL DEFAULT FALSE,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ─── Announcements ───────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.announcements (
  id           UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  title        TEXT NOT NULL,
  content      TEXT NOT NULL,
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  created_by   UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ─── Internships ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.internships (
  id                         UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  title                      TEXT NOT NULL,
  organization               TEXT NOT NULL,
  description                TEXT NOT NULL,
  roles_and_responsibilities TEXT,
  perks_and_benefits         TEXT,
  eligibility_criteria       TEXT,
  selection_process          TEXT,
  important_info             TEXT,
  location                   TEXT NOT NULL DEFAULT 'Remote',
  type                       TEXT NOT NULL DEFAULT 'remote' CHECK (type IN ('remote','onsite','hybrid')),
  duration                   TEXT,
  deadline                   DATE,
  apply_url                  TEXT,
  is_active                  BOOLEAN NOT NULL DEFAULT TRUE,
  created_by                 UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at                 TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at                 TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ─── Internship Applications ──────────────────────────────────
CREATE TABLE IF NOT EXISTS public.internship_applications (
  id              UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  internship_id   UUID REFERENCES public.internships(id) ON DELETE CASCADE NOT NULL,
  applicant_name  TEXT NOT NULL,
  applicant_email TEXT NOT NULL,
  college         TEXT NOT NULL,
  course          TEXT NOT NULL,
  year            TEXT NOT NULL,
  interest_note   TEXT NOT NULL,
  cv_url          TEXT,
  status          TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','shortlisted','accepted','rejected')),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ─── Magazines ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.magazines (
  id               UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  title            TEXT NOT NULL,
  issue_number     INTEGER NOT NULL,
  description      TEXT,
  cover_image_url  TEXT,
  pdf_url          TEXT,
  published_date   DATE NOT NULL DEFAULT CURRENT_DATE,
  is_published     BOOLEAN NOT NULL DEFAULT FALSE,
  created_by       UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(issue_number)
);

-- ─── Activity Logs ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.activity_logs (
  id          UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id     UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  action      TEXT NOT NULL,
  entity_type TEXT,
  entity_id   TEXT,
  metadata    JSONB,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ─── Site Content ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.site_content (
  id         UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  key        TEXT UNIQUE NOT NULL,
  value      TEXT NOT NULL,
  updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ─── Notifications ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.notifications (
  id         UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id    UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  title      TEXT NOT NULL,
  message    TEXT NOT NULL,
  is_read    BOOLEAN NOT NULL DEFAULT FALSE,
  type       TEXT NOT NULL DEFAULT 'info' CHECK (type IN ('info','success','warning','announcement','internship','magazine')),
  link       TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ═══════════════════════════════════════════════════════════════
-- TRIGGER: Auto-create profile on new auth user
-- ═══════════════════════════════════════════════════════════════
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  assigned_role user_role := 'user';
  user_full_name TEXT;
BEGIN
  -- Determine role
  IF NEW.email = 'bsmanikanta2004@gmail.com' THEN
    assigned_role := 'permanent_owner';
  ELSIF NEW.email = 'lexora.community@gmail.com' THEN
    assigned_role := 'owner';
  END IF;

  -- Get full name from metadata or use email prefix
  user_full_name := COALESCE(
    NEW.raw_user_meta_data->>'full_name',
    split_part(NEW.email, '@', 1)
  );

  INSERT INTO public.profiles (id, full_name, email, role)
  VALUES (NEW.id, user_full_name, NEW.email, assigned_role);

  RETURN NEW;
END;
$$;

-- Drop and recreate the trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ═══════════════════════════════════════════════════════════════
-- FUNCTION: Prevent permanent_owner downgrade
-- ═══════════════════════════════════════════════════════════════
CREATE OR REPLACE FUNCTION public.prevent_permanent_owner_change()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Prevent changing role OF permanent_owner (except by themselves via UI is blocked in frontend)
  IF OLD.role = 'permanent_owner' AND NEW.role != 'permanent_owner' THEN
    RAISE EXCEPTION 'Cannot change the role of a permanent owner';
  END IF;
  -- Prevent promoting anyone TO permanent_owner via UI
  IF OLD.role != 'permanent_owner' AND NEW.role = 'permanent_owner' THEN
    RAISE EXCEPTION 'Cannot promote to permanent_owner';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS guard_permanent_owner ON public.profiles;
CREATE TRIGGER guard_permanent_owner
  BEFORE UPDATE OF role ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.prevent_permanent_owner_change();

-- ═══════════════════════════════════════════════════════════════
-- ROW LEVEL SECURITY
-- ═══════════════════════════════════════════════════════════════

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.internships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.internship_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.magazines ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Helper function to check roles
CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS user_role
LANGUAGE sql
SECURITY DEFINER
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$;

-- ─── Profiles RLS ─────────────────────────────────────────────

-- Anyone can read profiles (except permanent_owner)
DROP POLICY IF EXISTS "profiles_select" ON public.profiles;
CREATE POLICY "profiles_select" ON public.profiles
  FOR SELECT USING (
    role != 'permanent_owner' OR id = auth.uid()
  );

-- Users can update their own profile (non-role fields)
DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE USING (id = auth.uid());

-- Owners/admins can update other profiles (but not permanent_owner)
DROP POLICY IF EXISTS "profiles_update_admin" ON public.profiles;
CREATE POLICY "profiles_update_admin" ON public.profiles
  FOR UPDATE USING (
    public.get_my_role() IN ('owner', 'permanent_owner', 'admin')
    AND profiles.role != 'permanent_owner'
  );

-- ─── Announcements RLS ────────────────────────────────────────
DROP POLICY IF EXISTS "ann_select_published" ON public.announcements;
CREATE POLICY "ann_select_published" ON public.announcements
  FOR SELECT USING (is_published = TRUE OR public.get_my_role() IN ('admin', 'owner', 'permanent_owner'));

DROP POLICY IF EXISTS "ann_insert_admin" ON public.announcements;
CREATE POLICY "ann_insert_admin" ON public.announcements
  FOR INSERT WITH CHECK (public.get_my_role() IN ('admin', 'owner', 'permanent_owner'));

DROP POLICY IF EXISTS "ann_update_admin" ON public.announcements;
CREATE POLICY "ann_update_admin" ON public.announcements
  FOR UPDATE USING (public.get_my_role() IN ('admin', 'owner', 'permanent_owner'));

DROP POLICY IF EXISTS "ann_delete_admin" ON public.announcements;
CREATE POLICY "ann_delete_admin" ON public.announcements
  FOR DELETE USING (public.get_my_role() IN ('admin', 'owner', 'permanent_owner'));

-- ─── Internships RLS ──────────────────────────────────────────
DROP POLICY IF EXISTS "int_select_active" ON public.internships;
CREATE POLICY "int_select_active" ON public.internships
  FOR SELECT USING (is_active = TRUE OR public.get_my_role() IN ('admin', 'owner', 'permanent_owner'));

DROP POLICY IF EXISTS "int_insert_admin" ON public.internships;
CREATE POLICY "int_insert_admin" ON public.internships
  FOR INSERT WITH CHECK (public.get_my_role() IN ('admin', 'owner', 'permanent_owner'));

DROP POLICY IF EXISTS "int_update_admin" ON public.internships;
CREATE POLICY "int_update_admin" ON public.internships
  FOR UPDATE USING (public.get_my_role() IN ('admin', 'owner', 'permanent_owner'));

DROP POLICY IF EXISTS "int_delete_admin" ON public.internships;
CREATE POLICY "int_delete_admin" ON public.internships
  FOR DELETE USING (public.get_my_role() IN ('admin', 'owner', 'permanent_owner'));

-- ─── Applications RLS ─────────────────────────────────────────
DROP POLICY IF EXISTS "app_insert_anyone" ON public.internship_applications;
CREATE POLICY "app_insert_anyone" ON public.internship_applications
  FOR INSERT WITH CHECK (TRUE); -- Anyone can apply

DROP POLICY IF EXISTS "app_select_admin" ON public.internship_applications;
CREATE POLICY "app_select_admin" ON public.internship_applications
  FOR SELECT USING (public.get_my_role() IN ('admin', 'owner', 'permanent_owner'));

DROP POLICY IF EXISTS "app_update_admin" ON public.internship_applications;
CREATE POLICY "app_update_admin" ON public.internship_applications
  FOR UPDATE USING (public.get_my_role() IN ('admin', 'owner', 'permanent_owner'));

-- ─── Magazines RLS ────────────────────────────────────────────
DROP POLICY IF EXISTS "mag_select_published" ON public.magazines;
CREATE POLICY "mag_select_published" ON public.magazines
  FOR SELECT USING (is_published = TRUE OR public.get_my_role() IN ('admin', 'owner', 'permanent_owner'));

DROP POLICY IF EXISTS "mag_insert_admin" ON public.magazines;
CREATE POLICY "mag_insert_admin" ON public.magazines
  FOR INSERT WITH CHECK (public.get_my_role() IN ('admin', 'owner', 'permanent_owner'));

DROP POLICY IF EXISTS "mag_update_admin" ON public.magazines;
CREATE POLICY "mag_update_admin" ON public.magazines
  FOR UPDATE USING (public.get_my_role() IN ('admin', 'owner', 'permanent_owner'));

DROP POLICY IF EXISTS "mag_delete_admin" ON public.magazines;
CREATE POLICY "mag_delete_admin" ON public.magazines
  FOR DELETE USING (public.get_my_role() IN ('admin', 'owner', 'permanent_owner'));

-- ─── Activity Logs RLS ────────────────────────────────────────
DROP POLICY IF EXISTS "logs_select_owner" ON public.activity_logs;
CREATE POLICY "logs_select_owner" ON public.activity_logs
  FOR SELECT USING (public.get_my_role() IN ('owner', 'permanent_owner'));

DROP POLICY IF EXISTS "logs_insert_admin" ON public.activity_logs;
CREATE POLICY "logs_insert_admin" ON public.activity_logs
  FOR INSERT WITH CHECK (public.get_my_role() IN ('admin', 'owner', 'permanent_owner'));

-- ─── Site Content RLS ─────────────────────────────────────────
DROP POLICY IF EXISTS "content_select_all" ON public.site_content;
CREATE POLICY "content_select_all" ON public.site_content
  FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "content_upsert_admin" ON public.site_content;
CREATE POLICY "content_upsert_admin" ON public.site_content
  FOR ALL USING (public.get_my_role() IN ('admin', 'owner', 'permanent_owner'));

-- ─── Notifications RLS ────────────────────────────────────────
DROP POLICY IF EXISTS "notif_select_own" ON public.notifications;
CREATE POLICY "notif_select_own" ON public.notifications
  FOR SELECT USING (user_id = auth.uid());

DROP POLICY IF EXISTS "notif_update_own" ON public.notifications;
CREATE POLICY "notif_update_own" ON public.notifications
  FOR UPDATE USING (user_id = auth.uid());

DROP POLICY IF EXISTS "notif_insert_admin" ON public.notifications;
CREATE POLICY "notif_insert_admin" ON public.notifications
  FOR INSERT WITH CHECK (public.get_my_role() IN ('admin', 'owner', 'permanent_owner'));

-- ═══════════════════════════════════════════════════════════════
-- STORAGE BUCKETS (run separately if needed)
-- ═══════════════════════════════════════════════════════════════
-- In Supabase Dashboard → Storage, create these buckets:
--   1. 'avatars'          — Public
--   2. 'magazine-covers'  — Public
--   3. 'magazine-pdfs'    — Public

-- ═══════════════════════════════════════════════════════════════
-- SEED: Initial site content
-- ═══════════════════════════════════════════════════════════════
INSERT INTO public.site_content (key, value) VALUES
  ('hero_title', 'Knowledge That Liberates'),
  ('hero_subtitle', 'A multidisciplinary platform for students and young professionals in law, management, and allied domains.'),
  ('about_mission', 'Lexora is founded with a singular purpose to maximise the spread of knowledge through collective contribution and minimal individual burden.'),
  ('contact_email', 'lexora.comm@gmail.com'),
  ('contact_phone_1', '+91 9926402817'),
  ('contact_phone_2', '+91 8688897127'),
  ('footer_tagline', 'Sa Vidyā Ya Vimuktaye — That knowledge which liberates'),
  ('linkedin_url', 'https://www.linkedin.com/company/lexora-community/?viewAsMember=true'),
  ('instagram_url', 'https://www.instagram.com/lexora.community/')
ON CONFLICT (key) DO NOTHING;

-- ═══════════════════════════════════════════════════════════════
-- REALTIME: Enable realtime on needed tables
-- ═══════════════════════════════════════════════════════════════
-- In Supabase Dashboard → Database → Replication, enable:
--   - public.announcements
--   - public.notifications
--   - public.activity_logs

-- Done! ✓
