@echo off
title Traveloop - Full Stack
echo.
echo  =========================================
echo   TRAVELOOP - Full Stack App Launcher
echo  =========================================
echo.
echo [1] Starting Backend (port 5000)...
start "Traveloop Backend" cmd /k "cd /d "%~dp0backend" && npm run dev"
timeout /t 3 /nobreak > nul
echo [2] Starting Frontend (port 3000)...
start "Traveloop Frontend" cmd /k "cd /d "%~dp0frontend" && npm start"
echo.
echo Both servers are launching in separate windows.
echo   Backend:  http://localhost:5000
echo   Frontend: http://localhost:3000
echo.
pause
