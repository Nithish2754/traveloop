@echo off
title Traveloop - Starting Backend
echo.
echo  ========================================
echo   Traveloop Backend Starting...
echo  ========================================
echo.
cd /d "%~dp0backend"
echo Starting Node.js backend on port 5000...
npm run dev
