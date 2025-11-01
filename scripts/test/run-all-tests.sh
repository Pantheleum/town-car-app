#!/bin/bash

# Town Car - Run All Tests Script
# This script runs tests for backend, customer app, and admin app

set -e  # Exit on error

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Logging functions
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

# Print header
echo "========================================"
echo "  Town Car - Comprehensive Test Suite"
echo "========================================"
echo ""

# Initialize test results
BACKEND_TESTS_PASSED=false
CUSTOMER_APP_TESTS_PASSED=false
ADMIN_APP_TESTS_PASSED=false

# 1. Backend Tests
log_info "Running Backend Tests..."
echo "----------------------------------------"

cd "$PROJECT_ROOT/town-car-backend"

if [ -d "node_modules" ]; then
    if npm test; then
        log_success "Backend tests passed!"
        BACKEND_TESTS_PASSED=true
    else
        log_error "Backend tests failed!"
    fi
else
    log_warning "Backend node_modules not found. Run 'npm install' first."
fi

echo ""

# 2. Customer App Tests
log_info "Running Customer App Tests..."
echo "----------------------------------------"

cd "$PROJECT_ROOT/town-car-customer-app"

if [ -f "pubspec.yaml" ]; then
    if flutter test; then
        log_success "Customer app tests passed!"
        CUSTOMER_APP_TESTS_PASSED=true
    else
        log_error "Customer app tests failed!"
    fi
else
    log_warning "Customer app not found."
fi

echo ""

# 3. Admin App Tests
log_info "Running Admin App Tests..."
echo "----------------------------------------"

cd "$PROJECT_ROOT/town-car-admin-app"

if [ -f "pubspec.yaml" ]; then
    if flutter test; then
        log_success "Admin app tests passed!"
        ADMIN_APP_TESTS_PASSED=true
    else
        log_error "Admin app tests failed!"
    fi
else
    log_warning "Admin app not found."
fi

echo ""
echo "========================================"
echo "  Test Results Summary"
echo "========================================"

if [ "$BACKEND_TESTS_PASSED" = true ]; then
    log_success "Backend Tests: PASSED"
else
    log_error "Backend Tests: FAILED"
fi

if [ "$CUSTOMER_APP_TESTS_PASSED" = true ]; then
    log_success "Customer App Tests: PASSED"
else
    log_error "Customer App Tests: FAILED"
fi

if [ "$ADMIN_APP_TESTS_PASSED" = true ]; then
    log_success "Admin App Tests: PASSED"
else
    log_error "Admin App Tests: FAILED"
fi

echo ""

# Overall result
if [ "$BACKEND_TESTS_PASSED" = true ] &&
   [ "$CUSTOMER_APP_TESTS_PASSED" = true ] &&
   [ "$ADMIN_APP_TESTS_PASSED" = true ]; then
    log_success "All tests passed! ✓"
    exit 0
else
    log_error "Some tests failed. Please review the output above."
    exit 1
fi
