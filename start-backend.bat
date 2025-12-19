@echo off
echo Starting Backend Server...
cd server
if not exist .env (
    echo ERROR: .env file not found!
    echo Please create server/.env with your Supabase credentials
    pause
    exit /b 1
)
echo Checking dependencies...
call npm install
echo Starting server...
call npm run dev

