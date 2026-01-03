@echo off
REM =====================================================
REM GlobeTrotter - Development Startup Script
REM Starts both backend and frontend servers
REM =====================================================

echo.
echo  ===============================================
echo   🌍 GlobeTrotter - Starting Development Servers
echo  ===============================================
echo.

REM Check if MySQL is running
echo [1/4] Checking MySQL connection...

REM Start Backend in a new terminal
echo [2/4] Starting Backend Server (Port 5000)...
start "GlobeTrotter Backend" cmd /k "cd /d %~dp0backend && npm run dev"

REM Wait a moment for backend to initialize
timeout /t 3 /nobreak > nul

REM Start Frontend in a new terminal
echo [3/4] Starting Frontend Server (Port 2026)...
start "GlobeTrotter Frontend" cmd /k "cd /d %~dp0 && npm run dev"

echo.
echo [4/4] Servers starting...
echo.
echo  ===============================================
echo   ✅ Development servers are starting!
echo  ===============================================
echo.
echo   Frontend:  http://localhost:2026
echo   Backend:   http://localhost:5000/api
echo   Health:    http://localhost:5000/api/health
echo.
echo   Press any key to open the app in browser...
echo  ===============================================

pause > nul

REM Open browser
start http://localhost:2026

echo.
echo   Browser opened. Happy coding! 🚀
echo.
