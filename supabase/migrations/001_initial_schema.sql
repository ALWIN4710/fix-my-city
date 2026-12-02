-- FIX MY CITY – Supabase PostgreSQL Schema & Row Level Security
-- Covers: Profiles & Roles, Departments, Complaints, Problem Passport Timeline,
-- Saved Issues, Community Votes, Notifications, and Storage Policies.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Enums
CREATE TYPE public.user_role AS ENUM ('citizen', 'admin', 'department');
CREATE TYPE public.complaint_category AS ENUM (
  'pothole_roads',
  'garbage_waste',
  'streetlight',
  'water_drainage',
  'encroachment_safety',
  'other'
);
CREATE TYPE public.complaint_severity AS ENUM ('low', 'medium', 'high', 'critical');
CREATE TYPE public.complaint_status AS ENUM (
  'submitted',
  'verified',
  'assigned',
  'in_progress',
  'resolved',
  'rejected',
  'duplicate',
  'reopened'
);

-- 2. Departments
CREATE TABLE public.departments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  name_ta TEXT NOT NULL,
  contact_email TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.departments (code, name, name_ta, contact_email) VALUES
  ('ROADS', 'Roads & Highways Engineering', 'சாலைகள் மற்றும் நெடுஞ்சாலைத் துறை', 'roads@coimbatore.gov.in'),
  ('WASTE', 'Solid Waste Management', 'திடக்கழிவு மேலாண்மைத் துறை', 'waste@coimbatore.gov.in'),
  ('WATER', 'Water Supply & Drainage (TWAD / CCMC)', 'குடிநீர் மற்றும் வடிகால் வாரியம்', 'water@coimbatore.gov.in'),
  ('LIGHTS', 'Electrical & Street Lighting', 'மின்சாரம் மற்றும் தெருவிளக்குத் துறை', 'lights@coimbatore.gov.in'),
  ('SAFETY', 'Town Planning & Public Safety', 'நகரமைப்பு மற்றும் பொதுப் பாதுகாப்பு', 'safety@coimbatore.gov.in');

-- 3. User Profiles (extends auth.users)
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone TEXT,
  role public.user_role NOT NULL DEFAULT 'citizen',
  department_id UUID REFERENCES public.departments(id) ON DELETE SET NULL,
  preferred_language TEXT NOT NULL DEFAULT 'en' CHECK (preferred_language IN ('en', 'ta')),
  ward_area TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Complaints
CREATE TABLE public.complaints (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  complaint_code TEXT UNIQUE NOT NULL,
  citizen_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category public.complaint_category NOT NULL,
  severity public.complaint_severity NOT NULL DEFAULT 'medium',
  status public.complaint_status NOT NULL DEFAULT 'submitted',
  contact_phone TEXT,
  contact_email TEXT,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  address TEXT NOT NULL,
  ward_area TEXT NOT NULL,
  before_image_url TEXT,
  after_image_url TEXT,
  assigned_department_id UUID REFERENCES public.departments(id) ON DELETE SET NULL,
  duplicate_of_id UUID REFERENCES public.complaints(id) ON DELETE SET NULL,
  supporter_count INTEGER NOT NULL DEFAULT 1,
  citizen_rating INTEGER CHECK (citizen_rating BETWEEN 1 AND 5),
  citizen_feedback TEXT,
  reopen_reason TEXT,
  verified_at TIMESTAMPTZ,
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_complaints_status ON public.complaints(status);
CREATE INDEX idx_complaints_category ON public.complaints(category);
CREATE INDEX idx_complaints_citizen_id ON public.complaints(citizen_id);
CREATE INDEX idx_complaints_code ON public.complaints(complaint_code);

-- 5. Problem Passport Timeline
CREATE TABLE public.complaint_timeline (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  complaint_id UUID NOT NULL REFERENCES public.complaints(id) ON DELETE CASCADE,
  actor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  actor_name TEXT NOT NULL,
  actor_role public.user_role NOT NULL,
  status public.complaint_status NOT NULL,
  note TEXT NOT NULL,
  evidence_image_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_timeline_complaint_id ON public.complaint_timeline(complaint_id);

-- 6. Community Votes & Saved Issues
CREATE TABLE public.complaint_votes (
  complaint_id UUID NOT NULL REFERENCES public.complaints(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (complaint_id, user_id)
);

CREATE TABLE public.saved_complaints (
  complaint_id UUID NOT NULL REFERENCES public.complaints(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (complaint_id, user_id)
);

-- 7. Notifications
CREATE TABLE public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  complaint_id UUID REFERENCES public.complaints(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  channel TEXT NOT NULL DEFAULT 'in_app' CHECK (channel IN ('in_app', 'email', 'whatsapp')),
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Row Level Security
ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.complaints ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.complaint_timeline ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.complaint_votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_complaints ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Helper to inspect current user's role safely
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS public.user_role
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$;

-- Departments: readable by all authenticated & anonymous map viewers
CREATE POLICY "Departments are publicly readable"
  ON public.departments FOR SELECT USING (TRUE);

-- Profiles: users read/update own profile; admins read all
CREATE POLICY "Users can view own profile or admins view all"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id OR public.current_user_role() = 'admin');

CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

-- Complaints: verified/assigned/in_progress/resolved visible publicly;
-- citizens see their own; admins & assigned department officials see relevant complaints
CREATE POLICY "Public can view verified civic complaints"
  ON public.complaints FOR SELECT
  USING (
    status IN ('verified', 'assigned', 'in_progress', 'resolved', 'reopened')
    OR auth.uid() = citizen_id
    OR public.current_user_role() IN ('admin', 'department')
  );

CREATE POLICY "Authenticated citizens can create complaints"
  ON public.complaints FOR INSERT
  WITH CHECK (auth.uid() = citizen_id);

CREATE POLICY "Citizens can update own feedback/reopen; admins & departments can update workflow"
  ON public.complaints FOR UPDATE
  USING (
    auth.uid() = citizen_id
    OR public.current_user_role() IN ('admin', 'department')
  );

-- Timeline: visible whenever parent complaint is visible
CREATE POLICY "Timeline follows complaint visibility"
  ON public.complaint_timeline FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.complaints c
      WHERE c.id = complaint_id
    )
  );

CREATE POLICY "Authenticated users can append timeline entries"
  ON public.complaint_timeline FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

-- Votes & Saved Issues
CREATE POLICY "Votes are readable by all"
  ON public.complaint_votes FOR SELECT USING (TRUE);

CREATE POLICY "Authenticated users can toggle own votes"
  ON public.complaint_votes FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users manage own saved complaints"
  ON public.saved_complaints FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Notifications
CREATE POLICY "Users read and update own notifications"
  ON public.notifications FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 9. Storage Bucket for Evidence Photos (run in Supabase Dashboard or SQL with storage schema access)
INSERT INTO storage.buckets (id, name, public)
VALUES ('complaint-evidence', 'complaint-evidence', TRUE)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public read access for complaint evidence"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'complaint-evidence');

CREATE POLICY "Authenticated users can upload complaint evidence"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'complaint-evidence' AND auth.role() = 'authenticated');
