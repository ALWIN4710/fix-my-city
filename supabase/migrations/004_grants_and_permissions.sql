-- Grant PostgreSQL schema & table permissions to Supabase API roles (`anon` and `authenticated`).
-- Row Level Security (RLS) policies still enforce per-row access control.

GRANT USAGE ON SCHEMA public TO anon, authenticated;

GRANT SELECT ON
  public.departments,
  public.complaints,
  public.complaint_timeline,
  public.complaint_votes,
  public.public_surveys
TO anon;

GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.current_user_role() TO anon, authenticated;
