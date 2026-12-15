@echo off
title Vodiy House AISA - Telegram Bot

set "BOT_PY=%~dp0bot\bot.py"
if not exist "%BOT_PY%" (
    echo [ERROR] bot\bot.py not found!
    pause
    exit /b 1
)

echo ============================================================
echo   Vodiy House AISA - Telegram Bot + 3D Mini App
echo ============================================================
echo.
python "%BOT_PY%"
pause
