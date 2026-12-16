@echo off
setlocal
cd /d "%~dp0"
title POTATO AI - WINDOWS DESKTOP BUILDER

echo ======================================================
echo        POTATO AI - WINDOWS DESKTOP EXE BUILDER
echo ======================================================
echo.
echo This creates a real desktop window with the original

echo Python brain, React interface and local llama.cpp inference.
echo.
echo The first build downloads packages and may take a while.
echo.

powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\build_desktop.ps1"
set "RESULT=%ERRORLEVEL%"

echo.
if "%RESULT%"=="0" (
  echo ======================================================
  echo             WINDOWS BUILD SUCCESSFUL
  echo ======================================================
  echo.
  echo Open desktop\release for the installer and portable EXE.
) else (
  echo ======================================================
  echo               WINDOWS BUILD FAILED
  echo ======================================================
  echo.
  echo Read the first BUILD ERROR above. Share the final output if needed.
)
echo.
pause
exit /b %RESULT%
