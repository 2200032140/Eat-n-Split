# Troubleshooting Guide

## Issue: "User not found" when searching by email

### Problem
Users exist in the database but search returns "user not found".

### Possible Causes

1. **Users exist in `auth.users` but not in `public.users`**
   - This happens if users signed up before the trigger was created
   - Or if the trigger failed to create profiles

2. **RLS Policies blocking the search**
   - Row Level Security might be preventing access

3. **Search query syntax issues**
   - Email format or case sensitivity issues

### Solutions

#### Solution 1: Sync Users from auth.users to public.users

Run this SQL script in Supabase SQL Editor:

```sql
-- Sync users from auth.users to public.users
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
```

Or use the provided script: `server/supabase/sync-users.sql`

#### Solution 2: Verify RLS Policies

Make sure the users table has the correct policies:

```sql
-- Check existing policies
SELECT * FROM pg_policies WHERE tablename = 'users';

-- If missing, create the policy:
CREATE POLICY "Users can view all users"
  ON public.users FOR SELECT
  USING (true);
```

#### Solution 3: Check if Users Exist

Run this query to see all users:

```sql
-- Check users in public.users
SELECT id, name, email FROM public.users;

-- Check users in auth.users
SELECT id, email, raw_user_meta_data FROM auth.users;
```

#### Solution 4: Test the Search Endpoint Directly

Test the API endpoint directly:

```bash
# Replace with your actual email
curl "http://localhost:5000/api/users/search?email=user@example.com"
```

Check the server logs for any errors.

#### Solution 5: Verify Trigger is Working

Check if the trigger exists:

```sql
-- Check if trigger exists
SELECT * FROM pg_trigger WHERE tgname = 'on_auth_user_created';

-- If missing, recreate it (see schema.sql)
```

### Quick Fix Script

Run this in Supabase SQL Editor to sync all users:

```sql
-- Quick sync script
DO $$
DECLARE
  auth_user RECORD;
BEGIN
  FOR auth_user IN SELECT id, email, raw_user_meta_data FROM auth.users
  LOOP
    INSERT INTO public.users (id, name, email)
    VALUES (
      auth_user.id,
      COALESCE(
        auth_user.raw_user_meta_data->>'name',
        SPLIT_PART(auth_user.email, '@', 1),
        'User'
      ),
      auth_user.email
    )
    ON CONFLICT (id) DO UPDATE
    SET email = EXCLUDED.email;
  END LOOP;
END $$;
```

### Debugging Steps

1. **Check server logs** when searching:
   ```bash
   # Look for search logs in your terminal
   ```

2. **Check browser console** for API errors

3. **Verify environment variables** are set correctly:
   ```bash
   # Backend
   echo $SUPABASE_URL
   echo $SUPABASE_SERVICE_ROLE_KEY
   
   # Frontend
   echo $REACT_APP_SUPABASE_URL
   echo $REACT_APP_SUPABASE_ANON_KEY
   ```

4. **Test database connection**:
   ```sql
   -- In Supabase SQL Editor
   SELECT COUNT(*) FROM public.users;
   ```

### Still Not Working?

1. Check Supabase Dashboard → Logs for errors
2. Verify your Supabase project URL and keys
3. Make sure the backend server is running
4. Check network tab in browser DevTools for API calls
