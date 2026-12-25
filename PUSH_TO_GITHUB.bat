@echo off
title Fixit Shield Pro V3.5 - Push to GitHub and Auto Build APK
echo ================================================================
echo   Fixit Shield Pro V3.5 - GitHub Upload + Auto Build Mobile APK
echo ================================================================
echo.

where git >nul 2>nul
if %errorlevel% neq 0 goto :NO_GIT

if not exist ".git" (
  echo [1/4] Initializing new Git repository...
  git init
  git branch -M main
)

git remote get-url origin >nul 2>nul
if %errorlevel% neq 0 goto :ADD_REMOTE
goto :DO_COMMIT

:ADD_REMOTE
echo.
echo Please create an empty repository on https://github.com/new first.
set "REPO_URL="
set /p REPO_URL=Paste your GitHub Repository URL: 
if not defined REPO_URL goto :EMPTY_URL
git remote add origin "%REPO_URL%"
goto :DO_COMMIT

:EMPTY_URL
echo [ERROR] Repository URL cannot be empty.
pause
exit /b 1

:NO_GIT
echo [ERROR] Git is not installed on this Windows PC.
echo Please download and install Git from: https://git-scm.com/download/win
pause
exit /b 1

:DO_COMMIT
set "COMMIT_MSG="
set /p COMMIT_MSG=Enter version / update message [default: Update Fixit Shield Pro V3.5]: 
if not defined COMMIT_MSG set "COMMIT_MSG=Update Fixit Shield Pro V3.5"

echo.
echo [2/4] Staging project files...
git add -A

echo [3/4] Committing changes...
git commit -m "%COMMIT_MSG%"

echo [4/4] Pushing to GitHub main branch...
git push -u origin main
if %errorlevel% neq 0 goto :PUSH_FAIL

echo.
echo ================================================================
echo   SUCCESS! GitHub Actions build-android-apk.yml runs automatically.
echo   Download FixitShieldMobile-V3.5.apk from:
echo     - GitHub Releases tab - tag mobile-v3.5-latest
echo     - GitHub Actions tab - Artifact Fixit-Shield-Pro-Mobile-V3.5-apk
echo ================================================================
where gh >nul 2>nul
if %errorlevel% equ 0 gh workflow run build-android-apk.yml
goto :END

:PUSH_FAIL
echo.
echo [TIP] If GitHub asked for login, sign in via the browser popup and run again.
echo [TIP] If the remote repo already had a README, run: git pull origin main --rebase

:END
pause
