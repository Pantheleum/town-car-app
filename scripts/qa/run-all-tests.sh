#!/bin/bash

# Town Car - Run All Tests Script
# This script runs all test suites for the Town Car application

set -e  # Exit on error

echo "======================================"
echo "  Town Car - Complete Test Suite     "
echo "======================================"
echo ""

# Color codes for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Test results tracking
TESTS_PASSED=0
TESTS_FAILED=0

# Function to print colored output
print_success() {
    echo -e "${GREEN}✓ $1${NC}"
}

print_error() {
    echo -e "${RED}✗ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠ $1${NC}"
}

print_info() {
    echo -e "ℹ $1"
}

# Function to run tests and track results
run_test_suite() {
    local test_name=$1
    local test_command=$2

    echo ""
    echo "======================================"
    echo "Running: $test_name"
    echo "======================================"

    if eval "$test_command"; then
        print_success "$test_name passed"
        ((TESTS_PASSED++))
    else
        print_error "$test_name failed"
        ((TESTS_FAILED++))
    fi
}

# Start time
START_TIME=$(date +%s)

echo "Test execution started at: $(date)"
echo ""

# ======================================
# 1. BACKEND TESTS
# ======================================

print_info "Starting Backend Tests..."

# Navigate to backend directory
cd town-car-backend || { print_error "Backend directory not found"; exit 1; }

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    print_warning "node_modules not found. Installing dependencies..."
    npm install
fi

# Unit Tests
run_test_suite "Backend Unit Tests" "npm test -- tests/unit --coverage"

# Integration Tests
run_test_suite "Backend Integration Tests" "npm test -- tests/integration"

# API Tests
run_test_suite "Backend API Tests" "npm test -- tests/api"

# E2E Tests
run_test_suite "Backend E2E Tests" "npm test -- tests/e2e"

# Go back to root
cd ..

# ======================================
# 2. CUSTOMER APP TESTS
# ======================================

print_info "Starting Customer App Tests..."

cd town-car-customer-app || { print_error "Customer app directory not found"; exit 1; }

# Flutter tests
run_test_suite "Customer App Unit Tests" "flutter test"

# Widget tests
run_test_suite "Customer App Widget Tests" "flutter test test/widgets"

# Integration tests (if any)
if [ -d "integration_test" ]; then
    print_warning "Skipping integration tests (requires emulator/device)"
    # run_test_suite "Customer App Integration Tests" "flutter test integration_test"
fi

cd ..

# ======================================
# 3. ADMIN APP TESTS
# ======================================

print_info "Starting Admin App Tests..."

cd town-car-admin-app || { print_error "Admin app directory not found"; exit 1; }

# Flutter tests
run_test_suite "Admin App Unit Tests" "flutter test"

# Widget tests
run_test_suite "Admin App Widget Tests" "flutter test test/widgets"

cd ..

# ======================================
# 4. PERFORMANCE TESTS (Optional)
# ======================================

echo ""
read -p "Run performance tests? This may take several minutes. (y/n) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    cd town-car-backend || exit 1

    # Check if Artillery is installed
    if command -v artillery &> /dev/null; then
        run_test_suite "Performance Load Test" "artillery run tests/performance/load-test.yml"
    else
        print_warning "Artillery not installed. Skipping performance tests."
        print_info "Install with: npm install -g artillery"
    fi

    cd ..
else
    print_warning "Skipping performance tests"
fi

# ======================================
# 5. SECURITY CHECKS
# ======================================

print_info "Running Security Checks..."

cd town-car-backend || exit 1

# npm audit
echo ""
echo "Running npm audit..."
if npm audit --audit-level=moderate; then
    print_success "No moderate or higher vulnerabilities found"
else
    print_warning "Vulnerabilities found. Review npm audit output."
fi

cd ..

# ======================================
# 6. CODE QUALITY (Linting)
# ======================================

print_info "Running Code Quality Checks..."

cd town-car-backend || exit 1

# ESLint
if command -v eslint &> /dev/null; then
    echo ""
    echo "Running ESLint..."
    if npm run lint; then
        print_success "Linting passed"
    else
        print_warning "Linting issues found"
    fi
else
    print_warning "ESLint not available"
fi

cd ..

# Customer App - Dart analysis
cd town-car-customer-app || exit 1

echo ""
echo "Running Flutter analyze..."
if flutter analyze; then
    print_success "Flutter analyze passed (Customer App)"
else
    print_warning "Flutter analyze found issues (Customer App)"
fi

cd ..

# Admin App - Dart analysis
cd town-car-admin-app || exit 1

echo ""
echo "Running Flutter analyze..."
if flutter analyze; then
    print_success "Flutter analyze passed (Admin App)"
else
    print_warning "Flutter analyze found issues (Admin App)"
fi

cd ..

# ======================================
# 7. TEST COVERAGE REPORT
# ======================================

print_info "Generating Coverage Reports..."

cd town-car-backend || exit 1

echo ""
echo "Backend test coverage:"
if [ -d "coverage" ]; then
    echo "Coverage report available at: town-car-backend/coverage/lcov-report/index.html"
else
    print_warning "Coverage report not found"
fi

cd ..

# ======================================
# SUMMARY
# ======================================

# End time
END_TIME=$(date +%s)
DURATION=$((END_TIME - START_TIME))
MINUTES=$((DURATION / 60))
SECONDS=$((DURATION % 60))

echo ""
echo "======================================"
echo "  TEST EXECUTION SUMMARY"
echo "======================================"
echo ""
echo "Total test suites passed: $TESTS_PASSED"
echo "Total test suites failed: $TESTS_FAILED"
echo "Execution time: ${MINUTES}m ${SECONDS}s"
echo ""

if [ $TESTS_FAILED -eq 0 ]; then
    print_success "All test suites passed! ✓"
    exit 0
else
    print_error "$TESTS_FAILED test suite(s) failed"
    exit 1
fi
