@echo off
title Murphy-TH Voice - One-Click Installer
cd /d "%~dp0"

echo ========================================================
echo    MURPHY-TH VOICE - Installer (OpenBMB VoxCPM2)
echo ========================================================
echo.

where python >nul 2>&1
if errorlevel 1 goto no_python

echo [1/5] Checking Python version...
python --version

if not exist "%~dp0.venv\Scripts\python.exe" (
    echo [2/5] Creating Python virtual environment...
    python -m venv "%~dp0.venv"
    if errorlevel 1 goto fail
) else (
    echo [2/5] Virtual environment already exists. Skipping creation.
)

echo [3/5] Upgrading pip and installing PyTorch...
"%~dp0.venv\Scripts\python.exe" -m pip install --upgrade pip
if errorlevel 1 goto fail

nvidia-smi >nul 2>&1
if errorlevel 1 goto install_cpu_torch

echo [INFO] NVIDIA GPU detected - installing PyTorch with CUDA 12.4...
"%~dp0.venv\Scripts\python.exe" -m pip install torch torchaudio --index-url https://download.pytorch.org/whl/cu124
if errorlevel 1 goto fail
goto install_deps

:install_cpu_torch
echo [INFO] No NVIDIA GPU detected - installing CPU PyTorch...
"%~dp0.venv\Scripts\python.exe" -m pip install torch torchaudio
if errorlevel 1 goto fail

:install_deps
echo [4/5] Installing OpenBMB VoxCPM2 and web studio dependencies...
"%~dp0.venv\Scripts\python.exe" -m pip install -r "%~dp0requirements.txt"
if errorlevel 1 goto fail

echo [5/5] Downloading OpenBMB VoxCPM2 model weights to this machine...
"%~dp0.venv\Scripts\python.exe" "%~dp0download_model.py" --model openbmb/VoxCPM2
if errorlevel 1 (
    echo [WARN] Model download did not finish now. It will auto-download when you first generate speech.
)

echo [INFO] Creating Pokeball desktop/folder shortcut...
powershell -NoProfile -Command "$ws = New-Object -ComObject WScript.Shell; $s = $ws.CreateShortcut((Join-Path '%~dp0' 'Murphy-TH Voice.lnk')); $s.TargetPath = (Join-Path '%~dp0' 'Murphy-TH Voice.bat'); $s.WorkingDirectory = '%~dp0'; $s.IconLocation = (Join-Path '%~dp0' 'web\assets\pokeball.ico') + ',0'; $s.Description = 'Launch Murphy-TH Voice - VoxCPM2 Studio'; $s.Save()"

echo.
echo ========================================================
echo    Installation Complete!
echo    Double-click "Murphy-TH Voice.lnk" or "Murphy-TH Voice.bat" to start.
echo ========================================================
pause
exit /b 0

:no_python
echo [ERROR] Python 3.10 - 3.12 was not found in PATH!
echo Please install Python 3.12 from https://www.python.org/downloads/
echo Make sure to check "Add Python to PATH" during installation.
pause
exit /b 1

:fail
echo.
echo [ERROR] Installation failed. Please check the error message above.
pause
exit /b 1
