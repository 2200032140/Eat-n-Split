# Supabase Setup Guide

This guide will help you set up Supabase for the Expense Sharing Application.

## Prerequisites

1. A Supabase account (sign up at https://supabase.com)
2. A new Supabase project

## Step 1: Create a Supabase Project

1. Go to https://app.supabase.com
2. Click "New Project"
3. Fill in your project details:
   - Name: `expense-sharing` (or any name you prefer)
   - Database Password: (save this securely)
   - Region: Choose closest to you
4. Wait for the project to be created (takes a few minutes)

## Step 2: Run the Database Schema

1. In your Supabase project, go to the SQL Editor
2. Copy the contents of `server/supabase/schema.sql`
3. Paste it into the SQL Editor
4. Click "Run" to execute the schema
5. Verify that all tables are created (check the Table Editor)

## Step 3: Get Your Supabase Credentials

1. Go to Project Settings → API
2. Copy the following values:
   - **Project URL** (e.g., `https://xxxxx.supabase.co`)
   - **anon/public key** (starts with `eyJ...`)
   - **service_role key** (starts with `eyJ...`) - Keep this secret!

## Step 4: Configure Environment Variables

### Backend (.env file in `server/` directory)

Create a `.env` file in the `server/` directory:

```env
SUPABASE_URL=https://xxxxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJ... (service_role key)
PORT=5000
```

### Frontend (.env file in root directory)

Create a `.env` file in the root directory:

```env
REACT_APP_SUPABASE_URL=https://xxxxx.supabase.co
REACT_APP_SUPABASE_ANON_KEY=eyJ... (anon/public key)
REACT_APP_API_URL=http://localhost:5000/api
```

## Step 5: Configure Authentication

1. In Supabase Dashboard, go to Authentication → Settings
2. Under "Site URL", add: `http://localhost:3000`
3. Under "Redirect URLs", add: `http://localhost:3000`
4. (Optional) Configure email templates if needed

## Step 6: Enable Email Authentication

1. Go to Authentication → Providers
2. Make sure "Email" provider is enabled
3. Configure email settings if needed (or use Supabase's default)

## Step 7: Test the Setup

1. Install dependencies:
   ```bash
   npm run install-all
   ```

2. Start the backend:
   ```bash
   npm run server:dev
   ```

3. Start the frontend (in a new terminal):
   ```bash
   npm start
   ```

4. Open http://localhost:3000
5. Try signing up with a new account
6. Create a group and add members by email

## Troubleshooting

### "Missing Supabase environment variables"
- Make sure you've created the `.env` files in both root and `server/` directories
- Restart your development servers after adding environment variables

### "Failed to fetch" errors
- Check that your backend server is running on port 5000
- Verify your Supabase URL and keys are correct
- Check browser console for CORS errors

### Authentication not working
- Verify your Supabase project URL and keys
- Check that email provider is enabled in Supabase
- Make sure redirect URLs are configured correctly

### Database errors
- Verify the schema was run successfully
- Check the Supabase logs in the Dashboard
- Ensure RLS policies are enabled (they should be from the schema)

## Security Notes

- **Never commit** `.env` files to version control
- The `service_role` key should only be used on the backend
- The `anon` key is safe to use in the frontend
- Row Level Security (RLS) policies protect your data

## Next Steps

- Customize email templates in Supabase
- Add OAuth providers (Google, GitHub, etc.) if needed
- Set up production environment variables
- Configure custom domain for authentication redirects

