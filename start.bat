@echo off
chcp 65001 >nul
title Layee - Backup
color 00

echo.
echo   Checking dependencies...
echo.

node -v >nul 2>&1
if %errorlevel% neq 0 (
    echo   [ERROR] Node.js is not installed !
    echo   Please install it from https://nodejs.org
    pause
    exit
)

if not exist "node_modules" (
    echo   [INFO] node_modules not found, installing dependencies...
    echo.
    npm install discord.js-selfbot-v13 axios chalk figlet readline-sync fs-extra
    echo.
    echo   [OK] Dependencies installed !
    echo.
) else (
    echo   [OK] Dependencies already installed !
    echo.
)

if not exist "config\config.json" (
    echo   [ERROR] config\config.json not found !
    echo   Please create it and add your token.
    pause
    exit
)

if not exist "backups" mkdir backups
if not exist "logs" mkdir logs

echo   [OK] All checks passed, launching...
echo.
timeout /t 1 >nul

node index.js
pause