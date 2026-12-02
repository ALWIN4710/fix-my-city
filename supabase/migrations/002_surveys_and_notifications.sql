-- Phase 6 Migration: Tamil Nadu People's Voice Survey 2026 & Consent-Based Notification Preferences

CREATE TABLE IF NOT EXISTS public.public_surveys (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  respondent_name TEXT NOT NULL DEFAULT 'Coimbatore Resident',
  ward_area TEXT NOT NULL,
  top_priority public.complaint_category NOT NULL,
  satisfaction_rating INTEGER NOT NULL CHECK (satisfaction_rating BETWEEN 1 AND 5),
  preferred_channel TEXT NOT NULL DEFAULT 'in_app' CHECK (preferred_channel IN ('in_app', 'email', 'whatsapp')),
  comment TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.notification_preferences (
  user_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  email_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  whatsapp_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  whatsapp_number TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.public_surveys ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notification_preferences ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public surveys are readable by all"
  ON public.public_surveys FOR SELECT USING (TRUE);

CREATE POLICY "Anyone authenticated can submit a survey response"
  ON public.public_surveys FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Users manage own notification preferences"
  ON public.notification_preferences FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
