@echo off
REM ================================================================
REM ESA Application - Full Stack Startup Script (Windows)
REM ================================================================
REM This script starts both the backend and frontend servers

echo.
echo ====================================
echo ESA Application Startup
echo ====================================
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed or not in PATH
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

REM Check if Maven/Java is installed
where mvn >nul 2>nul
if %errorlevel% neq 0 (
    echo WARNING: Maven is not in PATH. Trying to use mvnw.cmd instead...
)

REM Check if MySQL is running
echo Checking MySQL connection...
mysql -u root -ptaufiq123 -e "SELECT 1" >nul 2>nul
if %errorlevel% neq 0 (
    echo WARNING: Cannot connect to MySQL
    echo Make sure MySQL is running with credentials: root/taufiq123
    echo.
)

REM Create uploads folder if it doesn't exist
if not exist "uploads" (
    mkdir uploads
    echo Created uploads folder
)

echo.
echo Starting Backend Server (Spring Boot)...
echo This will open in a new window
start cmd /k "cd backend\eas && call mvnw spring-boot:run"

timeout /t 3

echo.
echo Starting Frontend Server (React/Vite)...
echo This will open in a new window
start cmd /k "cd frontend && npm install && npm run dev"

echo.
echo ====================================
echo Startup Complete!
echo ====================================
echo.
echo Backend will start on:  http://localhost:8080
echo Frontend will start on: http://localhost:5173
echo.
echo Waiting for servers to initialize...
timeout /t 5

echo.
echo Opening Frontend in browser...
start http://localhost:5173

echo.
echo Both servers should now be running.
echo Close either command window to stop that server.
pause
