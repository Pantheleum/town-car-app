#!/bin/bash

# Town Car - Backend Test Runner
# Runs comprehensive backend tests with coverage

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"
BACKEND_DIR="$PROJECT_ROOT/town-car-backend"

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

echo "========================================"
echo "  Backend Test Suite"
echo "========================================"
echo ""

cd "$BACKEND_DIR"

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    log_info "Installing dependencies..."
    npm install
    echo ""
fi

# Run tests based on argument
case "${1:-all}" in
    unit)
        log_info "Running unit tests..."
        npm test -- tests/unit
        ;;
    integration)
        log_info "Running integration tests..."
        npm test -- tests/integration
        ;;
    api)
        log_info "Running API tests..."
        npm test -- tests/api
        ;;
    watch)
        log_info "Running tests in watch mode..."
        npm run test:watch
        ;;
    coverage)
        log_info "Running tests with coverage report..."
        npm test -- --coverage
        echo ""
        log_info "Coverage report generated in coverage/"
        ;;
    all)
        log_info "Running all backend tests with coverage..."
        npm test
        ;;
    *)
        log_error "Unknown test type: ${1}"
        echo ""
        echo "Usage: $0 [unit|integration|api|watch|coverage|all]"
        exit 1
        ;;
esac

echo ""
log_success "Backend tests completed!"

# Open coverage report if requested
if [ "$2" = "--open-coverage" ]; then
    log_info "Opening coverage report..."
    if [ -f "coverage/lcov-report/index.html" ]; then
        open coverage/lcov-report/index.html 2>/dev/null ||
        xdg-open coverage/lcov-report/index.html 2>/dev/null ||
        start coverage/lcov-report/index.html 2>/dev/null ||
        log_error "Could not open coverage report automatically"
    fi
fi
