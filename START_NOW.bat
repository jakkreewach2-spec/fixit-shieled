@echo off
title Fixit Shield Pro V3.0 - Quick Launch
cd /d "%~dp0"
if not exist "node_modules" (
  echo Installing required packages first...
  call npm install
)
echo Starting Fixit Shield Pro V3.0...
call npm start
pause
