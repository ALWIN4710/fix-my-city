-- Allow PostgREST joins from public complaints to citizen display name without exposing email/phone.
-- RLS policies on public.profiles still protect private columns and rows.

GRANT SELECT (id, full_name) ON public.profiles TO anon;
