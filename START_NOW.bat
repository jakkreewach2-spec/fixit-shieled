@echo off
title Fixit Shield Pro V3.1 - Quick Launch
cd /d "%~dp0"
if not exist "node_modules" (
  echo Installing required packages first...
  call npm install
)
echo Starting Fixit Shield Pro V3.1...
call npm start
pause
