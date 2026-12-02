-- Automatically creates a row in public.profiles whenever a new user signs up via Supabase Auth.
-- Works safely whether "Confirm email" is enabled or disabled.

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (
    id,
    full_name,
    email,
    phone,
    role,
    preferred_language,
    ward_area
  )
  VALUES (
    NEW.id,
    COALESCE(NULLIF(TRIM(NEW.raw_user_meta_data ->> 'full_name'), ''), split_part(COALESCE(NEW.email, 'citizen'), '@', 1)),
    COALESCE(NEW.email, ''),
    NULLIF(TRIM(NEW.raw_user_meta_data ->> 'phone'), ''),
    'citizen',
    CASE
      WHEN (NEW.raw_user_meta_data ->> 'preferred_language') IN ('en', 'ta')
        THEN (NEW.raw_user_meta_data ->> 'preferred_language')
      ELSE 'en'
    END,
    COALESCE(NULLIF(TRIM(NEW.raw_user_meta_data ->> 'ward_area'), ''), 'RS Puram')
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();
