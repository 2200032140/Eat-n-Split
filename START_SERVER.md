# How to Start the Backend Server

## The Error You're Seeing

`ERR_CONNECTION_REFUSED` means the backend server is not running. The frontend is trying to connect to `http://localhost:5000` but nothing is listening on that port.

## Quick Fix

### Step 1: Create Environment File

Create a file named `.env` in the `server/` directory with your Supabase credentials:

```env
SUPABASE_URL=https://ukiigunvjqivkvehleuw.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
PORT=5000
```

**To get your service_role_key:**
1. Go to https://app.supabase.com
2. Select your project
3. Go to Settings → API
4. Copy the `service_role` key (NOT the anon key - this is secret!)

### Step 2: Install Dependencies (if not done)

```bash
cd server
npm install
```

### Step 3: Start the Backend Server

**Option A: Using npm script (recommended)**
```bash
# From the root directory
npm run server:dev

# OR from server directory
cd server
npm run dev
```

**Option B: Run directly**
```bash
cd server
node server.js
```

### Step 4: Verify Server is Running

You should see:
```
Server is running on port 5000
```

Test it by opening: http://localhost:5000/api/health

You should see: `{"status":"OK","message":"Server is running"}`

### Step 5: Start Frontend (in a new terminal)

```bash
# From root directory
npm start
```

## Running Both Together

From the root directory:
```bash
npm run dev
```

This starts both backend and frontend together.

## Troubleshooting

### Port 5000 already in use
```bash
# Windows - find what's using port 5000
netstat -ano | findstr :5000

# Kill the process (replace PID with actual process ID)
taskkill /PID <PID> /F
```

### Missing dependencies
```bash
cd server
npm install
```

### Environment variables not loading
- Make sure `.env` file is in `server/` directory
- Restart the server after creating/editing `.env`
- Don't use quotes around values in `.env` file

### Still not working?
1. Check server terminal for errors
2. Verify Supabase URL and keys are correct
3. Make sure you're using `service_role` key (not `anon` key) for backend

