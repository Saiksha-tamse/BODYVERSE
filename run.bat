@echo off
title BODYVERSE - Human Digital Twin Launcher
cls
echo ====================================================================
echo   BODYVERSE - Your Life. Your Body. Your Digital Twin.
echo   BETATHON 2026 - Fitness Track
echo ====================================================================
echo.
where python >nul 2>nul
if %ERRORLEVEL% equ 0 (
    echo [OK] Python detected. Launching BODYVERSE on http://localhost:3000...
    python start_server.py
) else (
    echo [!] Python not found on PATH. Opening index.html directly...
    start "" "%~dp0index.html"
)
echo.
pause
