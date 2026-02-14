# ================================================================
# ESA Application - Full Stack Startup Script (PowerShell)
# ================================================================
# This script starts both the backend and frontend servers

Write-Host "`n====================================" -ForegroundColor Cyan
Write-Host "ESA Application Startup" -ForegroundColor Cyan
Write-Host "====================================" -ForegroundColor Cyan
Write-Host ""

# Check if Node.js is installed
$nodeExists = $null -ne (Get-Command node -ErrorAction SilentlyContinue)
if (-not $nodeExists) {
    Write-Host "ERROR: Node.js is not installed or not in PATH" -ForegroundColor Red
    Write-Host "Please install Node.js from https://nodejs.org/" -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit 1
}

# Check if Maven is installed
$mvnExists = $null -ne (Get-Command mvn -ErrorAction SilentlyContinue)
if (-not $mvnExists) {
    Write-Host "WARNING: Maven is not in PATH. Trying to use mvnw.cmd instead..." -ForegroundColor Yellow
}

# Check if MySQL is running
Write-Host "Checking MySQL connection..." -ForegroundColor Cyan
try {
    $mysqlTest = mysql -u root -ptaufiq123 -e "SELECT 1" 2>$null
    if ($LASTEXITCODE -eq 0) {
        Write-Host "MySQL connection successful" -ForegroundColor Green
    }
} catch {
    Write-Host "WARNING: Cannot connect to MySQL" -ForegroundColor Yellow
    Write-Host "Make sure MySQL is running with credentials: root/taufiq123" -ForegroundColor Yellow
}

# Create uploads folder if it doesn't exist
if (-not (Test-Path "uploads")) {
    New-Item -ItemType Directory -Path "uploads" | Out-Null
    Write-Host "Created uploads folder" -ForegroundColor Green
}

Write-Host ""
Write-Host "Starting Backend Server (Spring Boot)..." -ForegroundColor Green
Write-Host "This will open in a new PowerShell window" -ForegroundColor Gray

# Start backend in new PowerShell window
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd backend/eas; & '.\mvnw.cmd' spring-boot:run"

Start-Sleep -Seconds 3

Write-Host ""
Write-Host "Starting Frontend Server (React/Vite)..." -ForegroundColor Green
Write-Host "This will open in a new PowerShell window" -ForegroundColor Gray

# Start frontend in new PowerShell window
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd frontend; npm install; npm run dev"

Write-Host ""
Write-Host "====================================" -ForegroundColor Cyan
Write-Host "Startup Complete!" -ForegroundColor Green
Write-Host "====================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Backend will start on:  http://localhost:8080" -ForegroundColor Yellow
Write-Host "Frontend will start on: http://localhost:5173" -ForegroundColor Yellow
Write-Host ""
Write-Host "Waiting for servers to initialize..." -ForegroundColor Gray
Start-Sleep -Seconds 5

Write-Host "Opening Frontend in browser..." -ForegroundColor Cyan
Start-Process "http://localhost:5173"

Write-Host ""
Write-Host "Both servers should now be running." -ForegroundColor Green
Write-Host "Close either PowerShell window to stop that server." -ForegroundColor Gray
Write-Host ""
Read-Host "Press Enter to continue"
