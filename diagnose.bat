@echo off
REM ================================================================
REM ESA Configuration Diagnostic Script
REM ================================================================
REM This script checks if your system is properly configured
REM to run the ESA application

setlocal enabledelayedexpansion

echo.
echo ====================================================================
echo ESA Configuration Diagnostic Tool
echo ====================================================================
echo.
echo Checking your system configuration...
echo.

set ERRORS=0
set WARNINGS=0

REM ==== Check Java ====
echo [1/6] Checking Java...
java -version 2>&1 | find "21" >nul 2>nul
if %errorlevel% neq 0 (
    for /f "tokens=*" %%i in ('java -version 2^>^&1') do (
        set JAVA_VERSION=%%i
    )
    echo   WARNING: Java 21 not detected
    echo   !JAVA_VERSION!
    set /a WARNINGS=WARNINGS+1
) else (
    echo   ✓ Java 21 found
)

REM ==== Check Node.js ====
echo [2/6] Checking Node.js...
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo   ✗ ERROR: Node.js not found
    echo   Install from: https://nodejs.org/
    set /a ERRORS=ERRORS+1
) else (
    for /f "tokens=*" %%i in ('node -v') do set NODE_VERSION=%%i
    echo   ✓ Node !NODE_VERSION! found
)

REM ==== Check npm ====
echo [3/6] Checking npm...
where npm >nul 2>nul
if %errorlevel% neq 0 (
    echo   ✗ ERROR: npm not found
    set /a ERRORS=ERRORS+1
) else (
    for /f "tokens=*" %%i in ('npm -v') do set NPM_VERSION=%%i
    echo   ✓ npm !NPM_VERSION! found
)

REM ==== Check MySQL ====
echo [4/6] Checking MySQL...
mysql -u root -ptaufiq123 -e "SELECT 1" >nul 2>nul
if %errorlevel% neq 0 (
    echo   ✗ ERROR: Cannot connect to MySQL
    echo   Verify:
    echo   - MySQL is running
    echo   - Username: root
    echo   - Password: taufiq123
    set /a ERRORS=ERRORS+1
) else (
    echo   ✓ MySQL accessible
)

REM ==== Check Database ====
echo [5/6] Checking Database...
mysql -u root -ptaufiq123 -e "USE esa_db; SHOW TABLES;" >nul 2>nul
if %errorlevel% neq 0 (
    echo   WARNING: Database 'esa_db' not found
    echo   It will be created automatically when backend starts
    set /a WARNINGS=WARNINGS+1
) else (
    echo   ✓ Database 'esa_db' found
)

REM ==== Check Uploads Folder ====
echo [6/6] Checking Uploads Folder...
if not exist "uploads" (
    echo   WARNING: 'uploads' folder not found in project root
    echo   Creating it now...
    mkdir uploads
    echo   ✓ Created 'uploads' folder
) else (
    echo   ✓ 'uploads' folder found
)

echo.
echo ====================================================================
echo Summary
echo ====================================================================
echo.
echo Errors:   %ERRORS%
echo Warnings: %WARNINGS%
echo.

if %ERRORS% equ 0 (
    echo Status: ✓ READY TO RUN
    echo.
    echo You can now run:
    echo   startup.bat  (to auto-start both backend and frontend)
    echo.
) else (
    echo Status: ✗ CONFIGURATION ISSUES FOUND
    echo.
    echo Please fix the errors above before running the application.
    echo See SETUP_GUIDE.md for detailed instructions.
    echo.
)

if %WARNINGS% gtr 0 (
    echo Notes:
    if not exist "uploads" (
        echo - The 'uploads' folder will be created automatically
    )
    if not exist "esa_db" (
        echo - The database 'esa_db' will be created automatically
    )
    echo.
)

echo ====================================================================
echo Installation Guide Files Available:
echo ====================================================================
echo   - README.md                    (Project overview)
echo   - SETUP_GUIDE.md               (Step-by-step setup)
echo   - CONFIGURATION_CHECKLIST.md   (Pre-flight checklist)
echo   - INSTALLATION_COMPLETE.md     (This config summary)
echo.

pause
