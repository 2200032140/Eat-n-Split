# Environment Variables Setup

## Create `.env` file in `server/` directory

Create a file named `.env` (no extension) in the `server/` folder with the following content:

```env
SUPABASE_URL=https://ukiigunvjqivkvehleuw.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
PORT=5000
```

## How to Get Your Service Role Key

1. Go to https://app.supabase.com
2. Select your project
3. Go to **Settings** → **API**
4. Find the **service_role** key (it's a long string starting with `eyJ...`)
5. Copy it and paste it in the `.env` file

**⚠️ Important:** 
- Use the **service_role** key (NOT the anon key)
- Keep this key secret - never commit it to git
- This key has admin privileges

## Example `.env` file:

```env
SUPABASE_URL=https://ukiigunvjqivkvehleuw.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVraWlndW52anFpdmt2ZWhsZXV3Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTY5ODc2ODAwMCwiZXhwIjoyMDE0MzQ0MDAwfQ.your_actual_key_here
PORT=5000
```

## After Creating `.env`:

1. **Install dependencies** (if not done):
   ```bash
   cd server
   npm install
   ```

2. **Restart the server**:
   ```bash
   npm run dev
   ```

The server should now start without errors!

