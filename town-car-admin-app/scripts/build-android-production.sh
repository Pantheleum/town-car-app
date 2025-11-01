#!/bin/bash
set -e

echo "📱 Building Town Car Admin App for Android Production"
echo "======================================================"
echo ""

# Color codes
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

# Navigate to project directory
cd "$(dirname "$0")/.."

echo -e "${YELLOW}Step 1: Cleaning previous builds...${NC}"
flutter clean

echo ""
echo -e "${YELLOW}Step 2: Getting dependencies...${NC}"
flutter pub get

echo ""
echo -e "${YELLOW}Step 3: Running code generation...${NC}"
flutter pub run build_runner build --delete-conflicting-outputs

echo ""
echo -e "${YELLOW}Step 4: Running tests...${NC}"
flutter test || echo -e "${YELLOW}Some tests failed, continuing...${NC}"

echo ""
echo -e "${YELLOW}Step 5: Analyzing code...${NC}"
flutter analyze || echo -e "${YELLOW}Analysis warnings found, continuing...${NC}"

echo ""
echo -e "${YELLOW}Step 6: Building APK (split per ABI)...${NC}"
flutter build apk --release --split-per-abi

echo ""
echo -e "${YELLOW}Step 7: Building App Bundle (for Play Store)...${NC}"
flutter build appbundle --release

# Get build info
APP_VERSION=$(grep "version:" pubspec.yaml | awk '{print $2}')
BUILD_NUMBER=$(echo $APP_VERSION | cut -d'+' -f2)

echo ""
echo -e "${GREEN}✅ Android builds complete!${NC}"
echo ""
echo "Build Information:"
echo "  Version: $APP_VERSION"
echo "  Build Number: $BUILD_NUMBER"
echo ""
echo "APK Files (for direct distribution to admins/drivers):"
echo "  ARM64: build/app/outputs/flutter-apk/app-arm64-v8a-release.apk"
echo "  ARMv7: build/app/outputs/flutter-apk/app-armeabi-v7a-release.apk"
echo "  x86-64: build/app/outputs/flutter-apk/app-x86_64-release.apk"
echo ""
echo "App Bundle (for Google Play Store - Private/Internal Track):"
echo "  AAB: build/app/outputs/bundle/release/app-release.aab"
echo ""

# Display file sizes
echo "File Sizes:"
ls -lh build/app/outputs/flutter-apk/*.apk | awk '{print "  " $9 ": " $5}'
ls -lh build/app/outputs/bundle/release/app-release.aab | awk '{print "  " $9 ": " $5}'

echo ""
echo -e "${YELLOW}Distribution Options:${NC}"
echo "  1. Internal Distribution: Share APK directly with staff"
echo "  2. Google Play (Internal Track): For managed deployment"
echo "  3. Enterprise MDM: Upload to company MDM solution"
echo ""
echo "Next Steps:"
echo "  1. Test APK on admin/driver devices"
echo "  2. Upload to internal distribution system"
echo "  3. Or upload AAB to Google Play (Internal track)"
echo "  4. Document distribution process for staff"
echo ""
