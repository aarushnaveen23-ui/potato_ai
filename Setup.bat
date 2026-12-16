@echo off
setlocal
cd /d "%~dp0"
call "%~dp0INSTALL_DEPENDENCIES.bat"
exit /b %ERRORLEVEL%
