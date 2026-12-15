@echo off
title Vodiy House AISA - 3D Real Estate Platform

set "APP_DIR=%~dp0"
set "PORT=8090"

if not exist "%APP_DIR%index.html" (
    echo [ERROR] index.html not found!
    pause
    exit /b 1
)

echo ============================================================
echo   Vodiy House AISA - 3D Real Estate and CRM Demo
echo ============================================================
echo.

where python >nul 2>&1
if errorlevel 1 goto NO_PYTHON

echo [OK] Starting local server at http://127.0.0.1:%PORT%
echo [INFO] Opening browser...
echo [INFO] Keep this window open while viewing demo (Ctrl+C to stop).
echo.

start "" cmd /c "timeout /t 1 /nobreak >nul & start http://127.0.0.1:%PORT%"
cd /d "%APP_DIR%"
python -m http.server %PORT% --bind 127.0.0.1
goto END

:NO_PYTHON
echo [INFO] Python not found, opening index.html directly...
start "" "%APP_DIR%index.html"

:END
