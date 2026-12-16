@echo off
setlocal
cd /d "%~dp0"
title POTATO AI DESKTOP

if exist "desktop\node_modules\electron\dist\electron.exe" (
    echo Starting Potato AI desktop window...
    pushd desktop
    call npm.cmd start
    set "RESULT=%ERRORLEVEL%"
    popd
    exit /b %RESULT%
)

if exist ".venv\Scripts\python.exe" (
    echo Electron desktop dependencies are not installed yet.
    echo Run INSTALL_DEPENDENCIES.bat and BUILD_EXE.bat first.
    echo Starting the source browser version instead...
    call RUN_SOURCE.bat
    exit /b %ERRORLEVEL%
)

echo Run INSTALL_DEPENDENCIES.bat first.
pause
exit /b 1
