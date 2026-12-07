@echo off
REM ============================================================
REM  HRMS - separate app (backend :5100, UI :5174)
REM  First run installs packages automatically.
REM ============================================================
cd /d "%~dp0hrms-backend"
node setup-env.js || (echo Could not create hrms-backend\.env & pause & exit /b 1)
if not exist node_modules (echo Installing hrms-backend packages... & call npm install)
start "HRMS Backend :5100" cmd /k "npm run dev"

cd /d "%~dp0hrms-frontend"
if not exist node_modules (echo Installing hrms-frontend packages... & call npm install)
start "HRMS UI :5174" cmd /k "npm run dev"

timeout /t 6 >nul
start "" http://localhost:5174
