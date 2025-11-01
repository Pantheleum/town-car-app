@echo off
echo ======================================
echo Building Town Car App for Play Store
echo ======================================
echo.

echo Step 1: Cleaning previous builds...
call flutter clean

echo.
echo Step 2: Getting dependencies...
call flutter pub get

echo.
echo Step 3: Building App Bundle (AAB)...
call flutter build appbundle --release

echo.
echo Step 4: Build complete!
echo.
echo Your AAB file is located at:
echo %CD%\build\app\outputs\bundle\release\app-release.aab
echo.
echo ======================================
echo Next Steps:
echo 1. Upload the AAB file to Google Play Console
echo 2. Complete all required store listing information
echo 3. Submit for review
echo ======================================
pause
