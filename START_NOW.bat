@echo off
title Fixit Shieled Pro V1.9 - Quick Launch
cd /d "%~dp0"
if not exist "node_modules" (
  echo Installing required packages first...
  call npm install
)
echo Starting Fixit Shieled Pro V1.9...
call npm start
pause
