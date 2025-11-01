@echo off
REM Town Car Backend Setup Script for Windows
REM This script automates the initial setup process

echo ==========================================
echo Town Car Backend Setup
echo ==========================================
echo.

REM Check Node.js
echo Checking Node.js version...
node -v >nul 2>&1
if %errorlevel% neq 0 (
    echo Error: Node.js is not installed
    exit /b 1
)
echo Node.js version:
node -v
echo.

REM Check npm
echo Checking npm...
npm -v >nul 2>&1
if %errorlevel% neq 0 (
    echo Error: npm is not installed
    exit /b 1
)
echo npm version:
npm -v
echo.

REM Install dependencies
echo Installing dependencies...
call npm install
if %errorlevel% neq 0 (
    echo Error: Failed to install dependencies
    exit /b 1
)
echo Dependencies installed successfully
echo.

REM Setup environment variables
if not exist .env (
    echo Setting up environment variables...
    copy .env.example .env
    echo .env file created from .env.example
    echo Please edit .env file with your configuration
) else (
    echo .env file already exists
)
echo.

REM Generate Prisma client
echo Generating Prisma client...
call npm run prisma:generate
if %errorlevel% neq 0 (
    echo Error: Failed to generate Prisma client
    exit /b 1
)
echo Prisma client generated successfully
echo.

REM Create directories
echo Creating necessary directories...
if not exist logs mkdir logs
if not exist uploads mkdir uploads
if not exist uploads\profiles mkdir uploads\profiles
if not exist uploads\vehicles mkdir uploads\vehicles
if not exist uploads\services mkdir uploads\services
echo Directories created successfully
echo.

echo ==========================================
echo Setup completed successfully!
echo ==========================================
echo.
echo Next steps:
echo 1. Edit .env file with your database and API keys
echo 2. Run 'npm run prisma:migrate' to setup database
echo 3. Run 'npm run prisma:seed' to seed initial data
echo 4. Run 'npm run dev' to start development server
echo.
echo Or use Docker:
echo   docker-compose up -d
echo.
pause
