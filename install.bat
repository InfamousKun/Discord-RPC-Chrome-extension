@echo off
rem Tells Chrome where the Discord helper is. Run again if you move this folder.
title Eye setup
set "PATH=%PATH%;%ProgramFiles%\nodejs"

where node >nul 2>nul
if not errorlevel 1 goto register
echo Eye needs Node.js, a free program. Installing it now...
winget install --id OpenJS.NodeJS.LTS -e --source winget
where node >nul 2>nul
if not errorlevel 1 goto register
echo.
echo Node.js could not be installed. Get it from https://nodejs.org, then run this file again.
pause
exit /b 1

:register
reg add "HKCU\Software\Google\Chrome\NativeMessagingHosts\tv.anisuge.discord" /ve /t REG_SZ /d "%~dp0host\tv.anisuge.discord.json" /f >nul
if errorlevel 1 (
  echo Setup failed: could not register the helper with Chrome.
  pause
  exit /b 1
)
echo.
echo Helper installed. Now add Eye to Chrome:
echo   1. Open chrome://extensions
echo   2. Turn on Developer mode, at the top right
echo   3. Click "Load unpacked" and choose this folder:
echo      %~dp0extension
echo   4. Click the Eye icon in the toolbar and follow the steps
echo.
pause
