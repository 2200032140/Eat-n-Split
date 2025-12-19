# Quick Fix Guide - Search and Group Creation Issues

## Problem
- Unable to search for existing users
- Unable to create groups

## Step-by-Step Fix

### 1. Sync Users from auth.users to public.users

**Run this SQL in Supabase SQL Editor:**

```sql
-- Sync all users from auth.users to public.users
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
ON CONFLICT (id) DO UPDATE
SET email = EXCLUDED.email;
```

### 2. Verify Users Exist

**Check if users are in public.users:**

```sql
SELECT id, name, email FROM public.users;
```

You should see all your users listed.

### 3. Test the Search Endpoint

**Open browser console and test:**

```javascript
// Test search API directly
fetch('http://localhost:5000/api/users/search?email=test@example.com')
  .then(r => r.json())
  .then(console.log)
  .catch(console.error);
```

Replace `test@example.com` with an actual email from your database.

### 4. Check Server Logs

When you search or create a group, check your backend server terminal for:
- Search queries
- Error messages
- Database connection issues

### 5. Verify Environment Variables

**Backend (`server/.env`):**
```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
PORT=5000
```

**Frontend (root `.env`):**
```env
REACT_APP_SUPABASE_URL=https://your-project.supabase.co
REACT_APP_SUPABASE_ANON_KEY=your_anon_key
REACT_APP_API_URL=http://localhost:5000/api
```

### 6. Restart Servers

After making changes:
```bash
# Stop both servers (Ctrl+C)
# Then restart:
npm run dev
```

### 7. Check Browser Console

Open browser DevTools (F12) and check:
- **Console tab** - for JavaScript errors
- **Network tab** - for API call failures
  - Look for `/api/users/search` calls
  - Look for `/api/groups` POST calls
  - Check response status codes

### Common Issues

#### Issue: "401 Unauthorized"
- **Solution**: Make sure you're logged in
- Check that auth token is being sent in headers

#### Issue: "No users found"
- **Solution**: Run the sync SQL script (step 1)
- Verify users exist in `public.users` table

#### Issue: "Failed to create group"
- **Solution**: Check server logs for specific error
- Verify all member IDs are valid user IDs
- Make sure you're authenticated

#### Issue: Search returns empty array
- **Solution**: 
  1. Check if users exist: `SELECT * FROM public.users;`
  2. Try searching with exact email match
  3. Check RLS policies allow reading users

### Debug Commands

**Check if backend is running:**
```bash
curl http://localhost:5000/api/health
```

**Test search endpoint:**
```bash
curl "http://localhost:5000/api/users/search?email=your@email.com"
```

**Check Supabase connection:**
- Go to Supabase Dashboard → Logs
- Check for any errors

### Still Not Working?

1. **Clear browser cache** and reload
2. **Check Supabase Dashboard** → Table Editor → `users` table
3. **Verify RLS policies** are correct (see schema.sql)
4. **Check network tab** in browser DevTools for actual API responses

### Expected Behavior

After fixes:
1. ✅ Typing 2+ characters in email search shows matching users
2. ✅ Clicking a user adds them to the group
3. ✅ Creating a group with name and members works
4. ✅ Group appears in the sidebar after creation

