@echo off
title Fixit Shieled Pro V1.8 - Quick Launch
cd /d "%~dp0"
if not exist "node_modules" (
  echo Installing required packages first...
  call npm install
)
echo Starting Fixit Shieled Pro V1.8...
call npm start
pause
