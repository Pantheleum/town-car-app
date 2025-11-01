#!/bin/bash
set -e

echo "📱 Building Town Car Customer App for iOS Production"
echo "====================================================="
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
echo -e "${YELLOW}Step 4: Installing iOS pods...${NC}"
cd ios
pod install
cd ..

echo ""
echo -e "${YELLOW}Step 5: Running tests...${NC}"
flutter test || echo -e "${YELLOW}Some tests failed, continuing...${NC}"

echo ""
echo -e "${YELLOW}Step 6: Analyzing code...${NC}"
flutter analyze || echo -e "${YELLOW}Analysis warnings found, continuing...${NC}"

echo ""
echo -e "${YELLOW}Step 7: Building iOS app...${NC}"
flutter build ios --release --no-codesign

# Get build info
APP_VERSION=$(grep "version:" pubspec.yaml | awk '{print $2}')
BUILD_NUMBER=$(echo $APP_VERSION | cut -d'+' -f2)

echo ""
echo -e "${GREEN}✅ iOS build complete!${NC}"
echo ""
echo "Build Information:"
echo "  Version: $APP_VERSION"
echo "  Build Number: $BUILD_NUMBER"
echo ""
echo "Build Location:"
echo "  ios/build/ios/iphoneos/Runner.app"
echo ""
echo "Next Steps:"
echo "  1. Open ios/Runner.xcworkspace in Xcode"
echo "  2. Select 'Any iOS Device' as target"
echo "  3. Product > Archive"
echo "  4. Distribute App > App Store Connect"
echo "  5. Upload to App Store Connect"
echo ""
echo "Or use fastlane for automated deployment:"
echo "  cd ios"
echo "  fastlane release"
echo ""

echo -e "${YELLOW}Important Checklist:${NC}"
echo "  [ ] Provisioning profile configured"
echo "  [ ] Distribution certificate installed"
echo "  [ ] Bundle ID matches App Store Connect"
echo "  [ ] Version number incremented"
echo "  [ ] Release notes prepared"
echo "  [ ] Screenshots uploaded"
echo ""
