#!/bin/bash

# Town Car - Mobile Apps Test Runner
# Runs Flutter tests for customer and admin apps

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"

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
echo "  Mobile Apps Test Suite"
echo "========================================"
echo ""

# Determine which app to test
APP="${1:-all}"
TEST_TYPE="${2:-all}"

run_flutter_tests() {
    local app_name=$1
    local app_dir=$2

    log_info "Testing $app_name..."
    echo "----------------------------------------"

    cd "$app_dir"

    # Check if pubspec.yaml exists
    if [ ! -f "pubspec.yaml" ]; then
        log_error "$app_name not found at $app_dir"
        return 1
    fi

    # Get dependencies if needed
    if [ ! -d ".dart_tool" ]; then
        log_info "Getting Flutter dependencies..."
        flutter pub get
        echo ""
    fi

    case "$TEST_TYPE" in
        unit)
            log_info "Running unit tests..."
            flutter test test/unit
            ;;
        bloc)
            log_info "Running BLoC tests..."
            flutter test test/blocs
            ;;
        widget)
            log_info "Running widget tests..."
            flutter test test/widgets
            ;;
        coverage)
            log_info "Running tests with coverage..."
            flutter test --coverage
            echo ""
            log_info "Coverage report generated at coverage/lcov.info"
            ;;
        all)
            log_info "Running all tests..."
            flutter test
            ;;
        *)
            log_error "Unknown test type: $TEST_TYPE"
            return 1
            ;;
    esac

    log_success "$app_name tests completed!"
    echo ""
}

# Run tests based on app selection
case "$APP" in
    customer)
        run_flutter_tests "Customer App" "$PROJECT_ROOT/town-car-customer-app"
        ;;
    admin)
        run_flutter_tests "Admin App" "$PROJECT_ROOT/town-car-admin-app"
        ;;
    all)
        run_flutter_tests "Customer App" "$PROJECT_ROOT/town-car-customer-app"
        run_flutter_tests "Admin App" "$PROJECT_ROOT/town-car-admin-app"
        ;;
    *)
        log_error "Unknown app: $APP"
        echo ""
        echo "Usage: $0 [customer|admin|all] [unit|bloc|widget|coverage|all]"
        exit 1
        ;;
esac

log_success "All mobile tests completed!"
