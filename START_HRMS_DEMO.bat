@echo off
REM ============================================================
REM  HRMS DEMO MODE - no database needed (development only)
REM  Login: any username, password demo123. Nothing is saved.
REM  Close the normal HRMS backend window first (port 5100).
REM ============================================================
cd /d "%~dp0hrms-backend"
if not exist node_modules (echo Installing hrms-backend packages... & call npm install)
start "HRMS Backend DEMO :5100" cmd /k "npm run dev:demo"

cd /d "%~dp0hrms-frontend"
if not exist node_modules (echo Installing hrms-frontend packages... & call npm install)
netstat -ano | findstr ":5174 " | findstr LISTENING >nul || start "HRMS UI :5174" cmd /k "npm run dev"

timeout /t 6 >nul
start "" http://localhost:5174
