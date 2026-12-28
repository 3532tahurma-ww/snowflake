@echo off
rem Snowflake - company editor (opens in the browser, saves into companies.js)
cd /d "%~dp0"
title Snowflake - Editor
powershell -NoProfile -ExecutionPolicy Bypass -File "tools\editor-server.ps1"
if errorlevel 1 pause
