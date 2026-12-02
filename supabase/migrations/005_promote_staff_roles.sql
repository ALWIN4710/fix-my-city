-- 1. Backfill any existing auth.users into public.profiles (safe to re-run)
INSERT INTO public.profiles (id, full_name, email, role, preferred_language, ward_area)
SELECT
  u.id,
  COALESCE(NULLIF(TRIM(u.raw_user_meta_data ->> 'full_name'), ''), split_part(COALESCE(u.email, 'user'), '@', 1)),
  COALESCE(u.email, ''),
  'citizen',
  'en',
  'RS Puram'
FROM auth.users u
ON CONFLICT (id) DO NOTHING;

-- 2. Promote Administrator accounts
UPDATE public.profiles
SET role = 'admin',
    full_name = 'CCMC Chief Administrator'
WHERE LOWER(email) IN ('admin1@fixmycity.in', 'admin@fixmycity.in');

UPDATE public.profiles
SET role = 'admin',
    full_name = 'Coimbatore City Moderator'
WHERE LOWER(email) = 'admin2@fixmycity.in';

-- 3. Promote Department Official accounts and link to their department
UPDATE public.profiles p
SET role = 'department',
    department_id = d.id,
    full_name = 'Roads & Highways Official'
FROM public.departments d
WHERE d.code = 'ROADS'
  AND LOWER(p.email) = 'roads.dept@fixmycity.in';

UPDATE public.profiles p
SET role = 'department',
    department_id = d.id,
    full_name = 'Solid Waste Dept Official'
FROM public.departments d
WHERE d.code = 'WASTE'
  AND LOWER(p.email) = 'waste.dept@fixmycity.in';

UPDATE public.profiles p
SET role = 'department',
    department_id = d.id,
    full_name = 'Water & Drainage Official'
FROM public.departments d
WHERE d.code = 'WATER'
  AND LOWER(p.email) = 'water.dept@fixmycity.in';

-- 4. Verify created staff accounts
SELECT email, full_name, role, department_id
FROM public.profiles
WHERE role IN ('admin', 'department')
ORDER BY role, email;
