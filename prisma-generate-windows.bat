@echo off
echo ========================================
echo Prisma Generate for Windows
echo ========================================
echo.
echo This script handles Windows file permission issues with Prisma
echo.

REM Check if Node processes are running and might be locking files
echo Checking for running Node processes...
tasklist | findstr /i "node.exe" > nul
if %errorlevel% equ 0 (
    echo WARNING: Node processes detected that might be locking files.
    echo.
    set /p killNodes="Do you want to kill all Node processes? (y/N): "
    if /i "%killNodes%"=="y" (
        echo Killing Node processes...
        taskkill /F /IM node.exe > nul 2>&1
        if %errorlevel% equ 0 (
            echo Node processes killed.
        ) else (
            echo No Node processes were running or couldn't be killed.
        )
    ) else (
        echo Skipping Node process termination.
    )
)

echo.
echo Cleaning up old Prisma client files...
REM Delete the Prisma client directory if it exists
if exist "node_modules\.prisma\client" (
    echo Removing old Prisma client...
    rmdir /s /q "node_modules\.prisma\client" 2>nul
    if %errorlevel% neq 0 (
        echo WARNING: Could not delete Prisma client directory.
        echo File may be locked. Trying to continue anyway...
    ) else (
        echo Old Prisma client removed.
    )
)

echo.
echo Generating Prisma client...
echo ========================================
npx prisma generate

if %errorlevel% equ 0 (
    echo.
    echo ========================================
    echo SUCCESS: Prisma client generated successfully!
    echo ========================================
) else (
    echo.
    echo ========================================
    echo ERROR: Prisma generate failed.
    echo ========================================
    echo.
    echo Possible solutions:
    echo 1. Close all applications using the project (VS Code, terminals, browsers)
    echo 2. Temporarily disable Windows Defender/antivirus
    echo 3. Run this script as Administrator
    echo 4. Manually delete node_modules/.prisma/client and try again
    echo.
    pause
    exit /b 1
)

echo.
echo Prisma client is ready for use.
pause