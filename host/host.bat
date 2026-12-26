@echo off
rem Chrome keeps its old PATH after Node.js is installed, so add the default location.
set "PATH=%PATH%;%ProgramFiles%\nodejs"
node "%~dp0host.js"
