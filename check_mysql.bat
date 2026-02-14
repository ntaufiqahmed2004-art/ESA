@echo off
REM ================================================================
REM MySQL Status Checker for ESA Application
REM ================================================================

echo.
echo Checking MySQL Installation and Status...
echo.

REM Check if MySQL client is available
where mysql >nul 2>nul
if %errorlevel% neq 0 (
    echo ✗ MySQL client not found in PATH
    echo.
    echo Solution:
    echo 1. Install MySQL from: https://dev.mysql.com/downloads/mysql/
    echo 2. Add MySQL to system PATH
    echo 3. Restart this script
    echo.
    pause
    exit /b 1
)

echo ✓ MySQL client found

REM Try to connect to MySQL
echo.
echo Attempting to connect to MySQL with credentials:
echo   Host: localhost:3306
echo   User: root
echo   Password: taufiq123
echo.

mysql -u root -ptaufiq123 -e "SELECT 1 AS connection_test;" >nul 2>nul

if %errorlevel% neq 0 (
    echo ✗ FAILED: Cannot connect to MySQL
    echo.
    echo Possible causes:
    echo 1. MySQL service is not running
    echo 2. Password is incorrect
    echo 3. MySQL is not installed
    echo.
    echo Solution:
    echo 1. Open Services (Win+R, type: services.msc)
    echo 2. Find MySQL service (e.g., MySQL80)
    echo 3. Right-click and select "Start"
    echo 4. Or reinstall MySQL from: https://dev.mysql.com/downloads/mysql/
    echo.
    pause
    exit /b 1
)

echo ✓ Successfully connected to MySQL

REM Show databases
echo.
echo Current databases:
mysql -u root -ptaufiq123 -e "SHOW DATABASES;"

REM Check if esa_db exists
echo.
mysql -u root -ptaufiq123 -e "USE esa_db; SHOW TABLES;" >nul 2>nul

if %errorlevel% equ 0 (
    echo ✓ Database 'esa_db' already exists with tables
    echo.
    mysql -u root -ptaufiq123 -e "USE esa_db; SHOW TABLES;"
) else (
    echo ⓘ Database 'esa_db' will be created automatically
    echo   when you start the backend (Spring Boot will create it)
)

echo.
echo ================================================================
echo MySQL Status: READY
echo ================================================================
echo.
echo You can now start the backend:
echo   cd backend\eas
echo   .\mvnw spring-boot:run
echo.

pause
