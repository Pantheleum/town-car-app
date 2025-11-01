#!/bin/bash

###############################################################################
# TOWN CAR - MOBILE APPS DEPLOYMENT SCRIPT
###############################################################################
# This script automates the building of Town Car mobile applications
# for production release to App Store and Google Play
#
# Prerequisites:
# - Flutter 3.0+ installed
# - Xcode (for iOS builds) on macOS
# - Android SDK configured
# - Signing certificates configured
# - App Store Connect / Google Play Console access
#
# Usage: ./deploy-mobile.sh [app] [platform]
# Examples:
#   ./deploy-mobile.sh customer all
#   ./deploy-mobile.sh admin android
#   ./deploy-mobile.sh customer ios
#
# Author: Town Car DevOps Team
# Last Updated: 2025-10-30
###############################################################################

set -e  # Exit on any error
set -u  # Exit on undefined variable
set -o pipefail  # Exit on pipe failure

###############################################################################
# CONFIGURATION
###############################################################################

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Script directory
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"

# Arguments
APP_TYPE="${1:-all}"  # customer, admin, or all
PLATFORM="${2:-all}"  # android, ios, or all

# Build settings
BUILD_NUMBER="${BUILD_NUMBER:-$(date +%Y%m%d%H%M)}"
VERSION_NAME="${VERSION_NAME:-1.0.0}"

# Paths
CUSTOMER_APP_PATH="$PROJECT_ROOT/town-car-customer-app"
ADMIN_APP_PATH="$PROJECT_ROOT/town-car-admin-app"

###############################################################################
# HELPER FUNCTIONS
###############################################################################

# Print colored messages
print_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

print_step() {
    echo ""
    echo -e "${GREEN}==>${NC} $1"
    echo ""
}

# Check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Validate prerequisites
validate_prerequisites() {
    print_step "Validating prerequisites..."

    # Check Flutter
    if ! command_exists flutter; then
        print_error "Flutter is not installed"
        print_info "Install Flutter from: https://flutter.dev/docs/get-started/install"
        exit 1
    fi

    FLUTTER_VERSION=$(flutter --version | head -n 1 | cut -d' ' -f2)
    print_info "Flutter version: $FLUTTER_VERSION"

    # Check Flutter doctor
    print_info "Running Flutter doctor..."
    flutter doctor -v

    # Check platform-specific requirements
    if [ "$PLATFORM" = "ios" ] || [ "$PLATFORM" = "all" ]; then
        if [[ "$OSTYPE" != "darwin"* ]]; then
            print_warning "iOS builds require macOS"
            if [ "$PLATFORM" = "ios" ]; then
                exit 1
            fi
            print_warning "Skipping iOS build..."
            PLATFORM="android"
        else
            if ! command_exists xcodebuild; then
                print_error "Xcode is not installed"
                exit 1
            fi
            print_info "Xcode version: $(xcodebuild -version | head -n 1)"
        fi
    fi

    if [ "$PLATFORM" = "android" ] || [ "$PLATFORM" = "all" ]; then
        if [ -z "${ANDROID_HOME:-}" ]; then
            print_warning "ANDROID_HOME is not set"
            print_info "Set ANDROID_HOME environment variable"
        fi
    fi

    print_success "Prerequisites validated"
}

# Clean Flutter project
clean_flutter_project() {
    local app_path=$1
    local app_name=$2

    print_step "Cleaning $app_name..."

    cd "$app_path"

    print_info "Running flutter clean..."
    flutter clean

    print_info "Removing build artifacts..."
    rm -rf build/
    rm -rf .dart_tool/
    rm -rf .flutter-plugins
    rm -rf .flutter-plugins-dependencies

    print_success "$app_name cleaned"
}

# Install dependencies
install_dependencies() {
    local app_path=$1
    local app_name=$2

    print_step "Installing dependencies for $app_name..."

    cd "$app_path"

    print_info "Running flutter pub get..."
    flutter pub get

    print_info "Running flutter pub upgrade..."
    flutter pub upgrade

    print_success "Dependencies installed for $app_name"
}

# Update version
update_version() {
    local app_path=$1
    local app_name=$2

    print_step "Updating version for $app_name..."

    cd "$app_path"

    # Update pubspec.yaml
    if [[ "$OSTYPE" == "darwin"* ]]; then
        sed -i '' "s/^version:.*/version: $VERSION_NAME+$BUILD_NUMBER/" pubspec.yaml
    else
        sed -i "s/^version:.*/version: $VERSION_NAME+$BUILD_NUMBER/" pubspec.yaml
    fi

    print_info "Version set to: $VERSION_NAME+$BUILD_NUMBER"
    print_success "Version updated for $app_name"
}

# Run tests
run_tests() {
    local app_path=$1
    local app_name=$2

    print_step "Running tests for $app_name..."

    cd "$app_path"

    print_info "Running flutter test..."
    flutter test

    if [ $? -ne 0 ]; then
        print_error "Tests failed for $app_name"
        exit 1
    fi

    print_success "All tests passed for $app_name"
}

# Analyze code
analyze_code() {
    local app_path=$1
    local app_name=$2

    print_step "Analyzing code for $app_name..."

    cd "$app_path"

    print_info "Running flutter analyze..."
    flutter analyze

    if [ $? -ne 0 ]; then
        print_warning "Code analysis found issues for $app_name"
        read -p "Continue anyway? (y/N) " -n 1 -r
        echo
        if [[ ! $REPLY =~ ^[Yy]$ ]]; then
            exit 1
        fi
    fi

    print_success "Code analysis completed for $app_name"
}

# Build Android APK
build_android_apk() {
    local app_path=$1
    local app_name=$2

    print_step "Building Android APK for $app_name..."

    cd "$app_path"

    print_info "Running flutter build apk --release..."
    flutter build apk --release \
        --build-number="$BUILD_NUMBER" \
        --build-name="$VERSION_NAME"

    if [ $? -ne 0 ]; then
        print_error "Android build failed for $app_name"
        exit 1
    fi

    local apk_path="build/app/outputs/flutter-apk/app-release.apk"
    if [ -f "$apk_path" ]; then
        local apk_size=$(du -h "$apk_path" | cut -f1)
        print_success "Android APK built successfully for $app_name"
        print_info "APK location: $apk_path"
        print_info "APK size: $apk_size"

        # Copy to releases directory
        local release_name="${app_name}-${VERSION_NAME}-${BUILD_NUMBER}.apk"
        mkdir -p "$PROJECT_ROOT/releases/android"
        cp "$apk_path" "$PROJECT_ROOT/releases/android/$release_name"
        print_info "APK copied to: releases/android/$release_name"
    else
        print_error "APK file not found!"
        exit 1
    fi
}

# Build Android App Bundle
build_android_bundle() {
    local app_path=$1
    local app_name=$2

    print_step "Building Android App Bundle for $app_name..."

    cd "$app_path"

    print_info "Running flutter build appbundle --release..."
    flutter build appbundle --release \
        --build-number="$BUILD_NUMBER" \
        --build-name="$VERSION_NAME"

    if [ $? -ne 0 ]; then
        print_error "Android App Bundle build failed for $app_name"
        exit 1
    fi

    local bundle_path="build/app/outputs/bundle/release/app-release.aab"
    if [ -f "$bundle_path" ]; then
        local bundle_size=$(du -h "$bundle_path" | cut -f1)
        print_success "Android App Bundle built successfully for $app_name"
        print_info "AAB location: $bundle_path"
        print_info "AAB size: $bundle_size"

        # Copy to releases directory
        local release_name="${app_name}-${VERSION_NAME}-${BUILD_NUMBER}.aab"
        mkdir -p "$PROJECT_ROOT/releases/android"
        cp "$bundle_path" "$PROJECT_ROOT/releases/android/$release_name"
        print_info "AAB copied to: releases/android/$release_name"
    else
        print_error "AAB file not found!"
        exit 1
    fi
}

# Build iOS
build_ios() {
    local app_path=$1
    local app_name=$2

    print_step "Building iOS for $app_name..."

    cd "$app_path"

    print_info "Running flutter build ios --release..."
    flutter build ios --release \
        --build-number="$BUILD_NUMBER" \
        --build-name="$VERSION_NAME" \
        --no-codesign

    if [ $? -ne 0 ]; then
        print_error "iOS build failed for $app_name"
        exit 1
    fi

    print_success "iOS build completed for $app_name"
    print_info "Next steps for iOS:"
    print_info "1. Open Xcode: open ios/Runner.xcworkspace"
    print_info "2. Select 'Any iOS Device' as the build destination"
    print_info "3. Product > Archive"
    print_info "4. Upload to App Store Connect"
}

# Build app
build_app() {
    local app_path=$1
    local app_name=$2
    local platform=$3

    print_info "=========================================="
    print_info "  Building $app_name - $platform"
    print_info "=========================================="

    # Validate app path
    if [ ! -d "$app_path" ]; then
        print_error "App directory not found: $app_path"
        exit 1
    fi

    # Clean project
    clean_flutter_project "$app_path" "$app_name"

    # Install dependencies
    install_dependencies "$app_path" "$app_name"

    # Update version
    update_version "$app_path" "$app_name"

    # Run tests
    run_tests "$app_path" "$app_name"

    # Analyze code
    analyze_code "$app_path" "$app_name"

    # Build for platforms
    if [ "$platform" = "android" ] || [ "$platform" = "all" ]; then
        build_android_apk "$app_path" "$app_name"
        build_android_bundle "$app_path" "$app_name"
    fi

    if [ "$platform" = "ios" ] || [ "$platform" = "all" ]; then
        if [[ "$OSTYPE" == "darwin"* ]]; then
            build_ios "$app_path" "$app_name"
        else
            print_warning "Skipping iOS build (requires macOS)"
        fi
    fi

    print_success "$app_name build completed!"
}

# Generate release notes
generate_release_notes() {
    print_step "Generating release notes..."

    local release_notes_file="$PROJECT_ROOT/releases/RELEASE_NOTES_${VERSION_NAME}.md"

    cat > "$release_notes_file" << EOF
# Town Car Mobile Apps - Release ${VERSION_NAME}

**Release Date:** $(date +"%Y-%m-%d")
**Build Number:** ${BUILD_NUMBER}

## What's New

### Customer App
- [List new features and improvements]
- [Bug fixes]

### Admin App
- [List new features and improvements]
- [Bug fixes]

## Technical Details

- **Version:** ${VERSION_NAME}
- **Build Number:** ${BUILD_NUMBER}
- **Flutter Version:** $(flutter --version | head -n 1)
- **Minimum Android:** 21 (Android 5.0)
- **Minimum iOS:** 12.0

## Release Artifacts

### Android
- Customer App APK: \`customer-app-${VERSION_NAME}-${BUILD_NUMBER}.apk\`
- Customer App Bundle: \`customer-app-${VERSION_NAME}-${BUILD_NUMBER}.aab\`
- Admin App APK: \`admin-app-${VERSION_NAME}-${BUILD_NUMBER}.apk\`
- Admin App Bundle: \`admin-app-${VERSION_NAME}-${BUILD_NUMBER}.aab\`

### iOS
- Built and archived via Xcode
- Uploaded to App Store Connect

## Testing

- [ ] Smoke tests passed
- [ ] Regression tests passed
- [ ] Performance tests passed
- [ ] UI/UX review completed

## Deployment

### Google Play Store
1. Upload AAB files to Google Play Console
2. Fill in release notes
3. Submit for review
4. Expected review time: 1-3 days

### Apple App Store
1. Archive and upload via Xcode
2. Complete App Store Connect forms
3. Submit for review
4. Expected review time: 1-3 days

## Notes

- Ensure backend API is updated to ${VERSION_NAME} before releasing
- Monitor crash reports after release
- Prepare rollback plan if needed

---

**Generated by:** deploy-mobile.sh
**Generated at:** $(date)
EOF

    print_info "Release notes generated: $release_notes_file"
    print_success "Release notes created"
}

###############################################################################
# MAIN BUILD FLOW
###############################################################################

main() {
    print_info "=========================================="
    print_info "  TOWN CAR MOBILE APPS BUILD"
    print_info "=========================================="
    print_info "App Type: $APP_TYPE"
    print_info "Platform: $PLATFORM"
    print_info "Version: $VERSION_NAME"
    print_info "Build Number: $BUILD_NUMBER"
    print_info "Timestamp: $(date)"
    print_info "=========================================="
    echo ""

    # Validate prerequisites
    validate_prerequisites

    # Create releases directory
    mkdir -p "$PROJECT_ROOT/releases/android"
    mkdir -p "$PROJECT_ROOT/releases/ios"

    # Build Customer App
    if [ "$APP_TYPE" = "customer" ] || [ "$APP_TYPE" = "all" ]; then
        build_app "$CUSTOMER_APP_PATH" "customer-app" "$PLATFORM"
    fi

    # Build Admin App
    if [ "$APP_TYPE" = "admin" ] || [ "$APP_TYPE" = "all" ]; then
        build_app "$ADMIN_APP_PATH" "admin-app" "$PLATFORM"
    fi

    # Generate release notes
    generate_release_notes

    # Build success summary
    echo ""
    print_success "=========================================="
    print_success "  BUILD COMPLETED SUCCESSFULLY!"
    print_success "=========================================="
    print_success "Version: $VERSION_NAME"
    print_success "Build Number: $BUILD_NUMBER"
    print_success "Releases: $PROJECT_ROOT/releases"
    print_success "=========================================="
    echo ""

    print_info "Next steps:"
    print_info ""
    print_info "Android:"
    print_info "1. Test APK on physical devices"
    print_info "2. Upload AAB to Google Play Console"
    print_info "3. Fill in store listing and release notes"
    print_info "4. Submit for review"
    print_info ""
    print_info "iOS:"
    print_info "1. Archive in Xcode"
    print_info "2. Upload to App Store Connect"
    print_info "3. Complete app information"
    print_info "4. Submit for review"
    print_info ""
    print_info "Post-Release:"
    print_info "1. Monitor crash reports (Firebase Crashlytics)"
    print_info "2. Track analytics (Firebase Analytics)"
    print_info "3. Monitor user feedback"
    print_info "4. Prepare hotfix if needed"
}

# Run main function
main "$@"
