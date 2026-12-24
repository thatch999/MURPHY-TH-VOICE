@echo off
title Murphy-TH Voice - VoxCPM2 Studio
cd /d "%~dp0"

echo ========================================================
echo    Murphy-TH Voice - OpenBMB VoxCPM2 Studio
echo    http://127.0.0.1:8808
echo ========================================================
echo.

if not exist "%~dp0.venv\Scripts\python.exe" goto missing_venv

"%~dp0.venv\Scripts\python.exe" "%~dp0server.py" --host 127.0.0.1 --port 8808 --open
if errorlevel 1 (
    echo.
    echo [ERROR] Murphy-TH Voice stopped with an error.
    pause
)
exit /b 0

:missing_venv
echo [ERROR] Python virtual environment .venv not found!
echo Please run install.bat first to install dependencies and download VoxCPM2.
pause
exit /b 1
