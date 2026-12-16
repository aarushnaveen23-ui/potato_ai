@echo off
setlocal
cd /d "%~dp0"
title POTATO AI - RUN FROM SOURCE
if not exist ".venv\Scripts\python.exe" (
  echo Run INSTALL_DEPENDENCIES.bat first.
  pause
  exit /b 1
)
if not exist "frontend\dist\index.html" (
  echo The frontend is not built. Run INSTALL_DEPENDENCIES.bat first.
  pause
  exit /b 1
)
if not exist "runtime\llama.cpp\llama-server.exe" (
  echo The inference runtime is missing. Run INSTALL_DEPENDENCIES.bat first.
  pause
  exit /b 1
)
cd backend
"..\.venv\Scripts\python.exe" -X utf8 -m potato_ai
pause
