@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Please install Node.js 18 or newer, then run this file again.
  pause
  exit /b 1
)
if not exist "node_modules\@observablehq\framework" (
  call npm ci
  if errorlevel 1 (
    pause
    exit /b 1
  )
)
echo Open the Local URL shown below, then choose Q1, Q2, or Q3.
echo Keep this window open while using the site. Press Ctrl+C to stop.
call npm run dev
pause
