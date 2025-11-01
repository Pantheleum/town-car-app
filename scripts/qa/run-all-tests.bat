@echo off
REM Town Car - Run All Tests Script (Windows)
REM This script runs all test suites for the Town Car application

setlocal enabledelayedexpansion

echo ======================================
echo   Town Car - Complete Test Suite
echo ======================================
echo.

REM Test results tracking
set TESTS_PASSED=0
set TESTS_FAILED=0

REM Start time
set START_TIME=%TIME%

echo Test execution started at: %DATE% %TIME%
echo.

REM ======================================
REM 1. BACKEND TESTS
REM ======================================

echo [INFO] Starting Backend Tests...

cd town-car-backend 2>nul || (
    echo [ERROR] Backend directory not found
    exit /b 1
)

REM Check if node_modules exists
if not exist "node_modules" (
    echo [WARNING] node_modules not found. Installing dependencies...
    call npm install
)

echo.
echo ======================================
echo Running: Backend Unit Tests
echo ======================================
call npm test -- tests/unit --coverage
if %ERRORLEVEL% EQU 0 (
    echo [SUCCESS] Backend Unit Tests passed
    set /a TESTS_PASSED+=1
) else (
    echo [FAILED] Backend Unit Tests failed
    set /a TESTS_FAILED+=1
)

echo.
echo ======================================
echo Running: Backend Integration Tests
echo ======================================
call npm test -- tests/integration
if %ERRORLEVEL% EQU 0 (
    echo [SUCCESS] Backend Integration Tests passed
    set /a TESTS_PASSED+=1
) else (
    echo [FAILED] Backend Integration Tests failed
    set /a TESTS_FAILED+=1
)

echo.
echo ======================================
echo Running: Backend API Tests
echo ======================================
call npm test -- tests/api
if %ERRORLEVEL% EQU 0 (
    echo [SUCCESS] Backend API Tests passed
    set /a TESTS_PASSED+=1
) else (
    echo [FAILED] Backend API Tests failed
    set /a TESTS_FAILED+=1
)

echo.
echo ======================================
echo Running: Backend E2E Tests
echo ======================================
call npm test -- tests/e2e
if %ERRORLEVEL% EQU 0 (
    echo [SUCCESS] Backend E2E Tests passed
    set /a TESTS_PASSED+=1
) else (
    echo [FAILED] Backend E2E Tests failed
    set /a TESTS_FAILED+=1
)

cd ..

REM ======================================
REM 2. CUSTOMER APP TESTS
REM ======================================

echo.
echo [INFO] Starting Customer App Tests...

cd town-car-customer-app 2>nul || (
    echo [ERROR] Customer app directory not found
    exit /b 1
)

echo.
echo ======================================
echo Running: Customer App Unit Tests
echo ======================================
call flutter test
if %ERRORLEVEL% EQU 0 (
    echo [SUCCESS] Customer App Unit Tests passed
    set /a TESTS_PASSED+=1
) else (
    echo [FAILED] Customer App Unit Tests failed
    set /a TESTS_FAILED+=1
)

cd ..

REM ======================================
REM 3. ADMIN APP TESTS
REM ======================================

echo.
echo [INFO] Starting Admin App Tests...

cd town-car-admin-app 2>nul || (
    echo [ERROR] Admin app directory not found
    exit /b 1
)

echo.
echo ======================================
echo Running: Admin App Unit Tests
echo ======================================
call flutter test
if %ERRORLEVEL% EQU 0 (
    echo [SUCCESS] Admin App Unit Tests passed
    set /a TESTS_PASSED+=1
) else (
    echo [FAILED] Admin App Unit Tests failed
    set /a TESTS_FAILED+=1
)

cd ..

REM ======================================
REM 4. SECURITY CHECKS
REM ======================================

echo.
echo [INFO] Running Security Checks...

cd town-car-backend 2>nul || exit /b 1

echo.
echo Running npm audit...
call npm audit --audit-level=moderate
if %ERRORLEVEL% EQU 0 (
    echo [SUCCESS] No moderate or higher vulnerabilities found
) else (
    echo [WARNING] Vulnerabilities found. Review npm audit output.
)

cd ..

REM ======================================
REM 5. CODE QUALITY (Linting)
REM ======================================

echo.
echo [INFO] Running Code Quality Checks...

cd town-car-backend 2>nul || exit /b 1

echo.
echo Running ESLint...
call npm run lint
if %ERRORLEVEL% EQU 0 (
    echo [SUCCESS] Linting passed
) else (
    echo [WARNING] Linting issues found
)

cd ..

cd town-car-customer-app 2>nul || exit /b 1

echo.
echo Running Flutter analyze (Customer App)...
call flutter analyze
if %ERRORLEVEL% EQU 0 (
    echo [SUCCESS] Flutter analyze passed (Customer App)
) else (
    echo [WARNING] Flutter analyze found issues (Customer App)
)

cd ..

cd town-car-admin-app 2>nul || exit /b 1

echo.
echo Running Flutter analyze (Admin App)...
call flutter analyze
if %ERRORLEVEL% EQU 0 (
    echo [SUCCESS] Flutter analyze passed (Admin App)
) else (
    echo [WARNING] Flutter analyze found issues (Admin App)
)

cd ..

REM ======================================
REM SUMMARY
REM ======================================

set END_TIME=%TIME%

echo.
echo ======================================
echo   TEST EXECUTION SUMMARY
echo ======================================
echo.
echo Total test suites passed: %TESTS_PASSED%
echo Total test suites failed: %TESTS_FAILED%
echo Started: %START_TIME%
echo Ended: %END_TIME%
echo.

if %TESTS_FAILED% EQU 0 (
    echo [SUCCESS] All test suites passed!
    exit /b 0
) else (
    echo [FAILED] %TESTS_FAILED% test suite(s) failed
    exit /b 1
)
