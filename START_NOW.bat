@echo off
title Fixit Shield Pro V2.2 - Quick Launch
cd /d "%~dp0"
if not exist "node_modules" (
  echo Installing required packages first...
  call npm install
)
echo Starting Fixit Shield Pro V2.2...
call npm start
pause
