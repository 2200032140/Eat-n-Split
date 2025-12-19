-- SQL script to sync users from auth.users to public.users
-- Run this in Supabase SQL Editor if users exist in auth.users but not in public.users

-- Insert users from auth.users that don't exist in public.users
INSERT INTO public.users (id, name, email)
SELECT 
  au.id,
  COALESCE(
    au.raw_user_meta_data->>'name',
    au.raw_user_meta_data->>'full_name',
    SPLIT_PART(au.email, '@', 1),
    'User'
  ) as name,
  au.email
FROM auth.users au
LEFT JOIN public.users pu ON au.id = pu.id
WHERE pu.id IS NULL
ON CONFLICT (id) DO NOTHING;

-- Update emails for existing users
UPDATE public.users pu
SET email = au.email
FROM auth.users au
WHERE pu.id = au.id
AND pu.email != au.email;

-- Show results
SELECT 
  COUNT(*) FILTER (WHERE pu.id IS NOT NULL) as users_in_public_users,
  COUNT(*) FILTER (WHERE pu.id IS NULL) as users_missing_profiles,
  COUNT(*) as total_auth_users
FROM auth.users au
LEFT JOIN public.users pu ON au.id = pu.id;

