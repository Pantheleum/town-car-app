@echo off
echo ==========================================
echo Town Car App - Play Store Setup Script
echo ==========================================
echo.

REM Check if keystore already exists
if exist "C:\Users\USER\upload-keystore.jks" (
    echo [OK] Keystore already exists at C:\Users\USER\upload-keystore.jks
    echo.
    goto :build
)

echo Step 1: Generating keystore...
echo.

REM Try Android Studio's keytool first
if exist "C:\Program Files\Android\Android Studio\jbr\bin\keytool.exe" (
    echo Using Android Studio's keytool...
    "C:\Program Files\Android\Android Studio\jbr\bin\keytool.exe" -genkey -v -keystore "C:\Users\USER\upload-keystore.jks" -storetype JKS -keyalg RSA -keysize 2048 -validity 10000 -alias upload -storepass "TownCar2024SecureKey!" -keypass "TownCar2024SecureKey!" -dname "CN=Town Car, OU=Development, O=Town Car Inc, L=City, ST=State, C=US"

    if errorlevel 1 (
        echo [ERROR] Failed to generate keystore
        goto :error
    )
    echo [OK] Keystore generated successfully!
    echo.
    goto :build
)

REM Try Android SDK's keytool
if exist "%LOCALAPPDATA%\Android\Sdk\cmdline-tools\latest\bin\keytool.bat" (
    echo Using Android SDK's keytool...
    "%LOCALAPPDATA%\Android\Sdk\cmdline-tools\latest\bin\keytool" -genkey -v -keystore "C:\Users\USER\upload-keystore.jks" -storetype JKS -keyalg RSA -keysize 2048 -validity 10000 -alias upload -storepass "TownCar2024SecureKey!" -keypass "TownCar2024SecureKey!" -dname "CN=Town Car, OU=Development, O=Town Car Inc, L=City, ST=State, C=US"

    if errorlevel 1 (
        echo [ERROR] Failed to generate keystore
        goto :error
    )
    echo [OK] Keystore generated successfully!
    echo.
    goto :build
)

echo [WARNING] Could not find keytool automatically.
echo Please run one of these commands manually:
echo.
echo Option 1 - Using Android Studio:
echo "C:\Program Files\Android\Android Studio\jbr\bin\keytool.exe" -genkey -v -keystore "C:\Users\USER\upload-keystore.jks" -storetype JKS -keyalg RSA -keysize 2048 -validity 10000 -alias upload -storepass "TownCar2024SecureKey!" -keypass "TownCar2024SecureKey!" -dname "CN=Town Car, OU=Development, O=Town Car Inc, L=City, ST=State, C=US"
echo.
echo Option 2 - Using Android SDK:
echo "%%LOCALAPPDATA%%\Android\Sdk\cmdline-tools\latest\bin\keytool" -genkey -v -keystore "C:\Users\USER\upload-keystore.jks" -storetype JKS -keyalg RSA -keysize 2048 -validity 10000 -alias upload -storepass "TownCar2024SecureKey!" -keypass "TownCar2024SecureKey!" -dname "CN=Town Car, OU=Development, O=Town Car Inc, L=City, ST=State, C=US"
echo.
echo After generating the keystore, run build_release.bat
pause
exit /b 1

:build
echo ==========================================
echo Building Release AAB
echo ==========================================
echo.

echo Step 2: Cleaning previous builds...
call flutter clean
if errorlevel 1 goto :error

echo.
echo Step 3: Getting dependencies...
call flutter pub get
if errorlevel 1 goto :error

echo.
echo Step 4: Building App Bundle (AAB)...
call flutter build appbundle --release
if errorlevel 1 goto :error

echo.
echo ==========================================
echo SUCCESS! Build Complete!
echo ==========================================
echo.
echo Your AAB file is located at:
echo %CD%\build\app\outputs\bundle\release\app-release.aab
echo.
echo Keystore location:
echo C:\Users\USER\upload-keystore.jks
echo.
echo Keystore credentials:
echo Password: TownCar2024SecureKey!
echo Alias: upload
echo.
echo IMPORTANT: Backup these files securely:
echo - C:\Users\USER\upload-keystore.jks
echo - %CD%\android\key.properties
echo.
echo ==========================================
echo Next Steps for Play Store:
echo ==========================================
echo 1. Go to https://play.google.com/console
echo 2. Create a new app
echo 3. Upload the AAB file above
echo 4. Complete store listing information
echo 5. Submit for review
echo ==========================================
echo.
pause
exit /b 0

:error
echo.
echo ==========================================
echo ERROR: Build failed!
echo ==========================================
echo Please check the error messages above.
echo.
pause
exit /b 1
