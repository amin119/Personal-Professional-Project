@echo off
REM Windows command file to run the Node.js client generation script
REM This provides a simple double-click solution for Windows users

echo.
echo ========================================
echo    API Client Generation (Node.js)
echo ========================================
echo.

REM Check if Node.js is available
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed or not in PATH
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

REM Run the Node.js script
echo Running client generation script...
echo.
node "%~dp0generate-client-node.js"

REM Check if the script succeeded
if %errorlevel% equ 0 (
    echo.
    echo ========================================
    echo    Client generation completed!
    echo ========================================
) else (
    echo.
    echo ========================================
    echo    Client generation failed!
    echo ========================================
)

echo.
echo Press any key to exit...
pause >nul
