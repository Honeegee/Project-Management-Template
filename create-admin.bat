@echo off
REM Admin User Creation Script for Windows
REM
REM This batch file creates an initial admin user for the application.
REM Use this when setting up a new instance or when you need to create
REM an admin account manually.
REM
REM Usage:
REM   create-admin.bat --email admin@example.com --password "SecurePass123!"
REM   OR
REM   npm run admin:create:win -- --email admin@example.com --password "SecurePass123!"

echo ========================================
echo   Admin User Creation Script
echo ========================================
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed or not in PATH.
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

REM Check if npm is installed
where npm >nul 2>nul
if %errorlevel% neq 0 (
    echo ERROR: npm is not installed or not in PATH.
    pause
    exit /b 1
)

REM Check if .env file exists
if not exist ".env" (
    echo WARNING: .env file not found.
    echo Please make sure you have configured your environment variables.
    echo.
)

REM Run the TypeScript script
echo Running admin creation script...
echo.

REM Pass all arguments to the TypeScript script
npx tsx scripts/create-admin.ts %*

if %errorlevel% neq 0 (
    echo.
    echo ERROR: Failed to create admin user.
    pause
    exit /b 1
)

echo.
echo ========================================
echo   Script completed successfully!
echo ========================================
echo.
pause