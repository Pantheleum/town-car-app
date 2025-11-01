# 📱 Town Car App - Play Store Submission Checklist

## ✅ Pre-Build Configuration (COMPLETED)

- [x] Updated application ID to unique package: `com.yourcompany.towncar`
- [x] Updated app label to: "Town Car"
- [x] Configured signing with keystore
- [x] Added required permissions to AndroidManifest.xml
- [x] Enabled ProGuard for code obfuscation
- [x] Set minSdk to 23, compileSdk to 36
- [x] Upgraded Kotlin to 2.1.0
- [x] Upgraded Gradle to 8.9

## 📦 Build Steps

### Option 1: Automated Build (Recommended)
```cmd
cd C:\Users\USER\PycharmProjects\PythonProject1\town-car-customer-app
setup_and_build.bat
```

### Option 2: Manual Build
```cmd
cd C:\Users\USER\PycharmProjects\PythonProject1\town-car-customer-app

REM Step 1: Generate keystore (if not exists)
REM See setup_and_build.bat for the full command

REM Step 2: Build AAB
flutter clean
flutter pub get
flutter build appbundle --release
```

## 🔐 Keystore Information

**Location:** `C:\Users\USER\upload-keystore.jks`

**Credentials:**
- Store Password: `TownCar2024SecureKey!`
- Key Password: `TownCar2024SecureKey!`
- Key Alias: `upload`

⚠️ **CRITICAL:** Backup these files:
- `C:\Users\USER\upload-keystore.jks`
- `android\key.properties`

**Store them in a secure location (cloud backup, password manager, etc.)**

## 📱 App Bundle Location

After successful build:
```
build\app\outputs\bundle\release\app-release.aab
```

## 🎨 Required Assets for Play Store

### App Icon
- **Size:** 512 x 512 pixels
- **Format:** 32-bit PNG with alpha
- **File size:** Max 1024 KB

### Feature Graphic
- **Size:** 1024 x 500 pixels
- **Format:** JPG or 24-bit PNG (no alpha)
- **File size:** Max 1024 KB

### Screenshots (Phone)
- **Quantity:** Minimum 2, maximum 8
- **Dimensions:** Between 320px and 3840px
- **Aspect ratio:** Between 16:9 and 9:16
- **Format:** JPG or 24-bit PNG

### Screenshots (7-inch Tablet) - Optional
- Same requirements as phone screenshots

### Screenshots (10-inch Tablet) - Optional
- Same requirements as phone screenshots

## 📝 Store Listing Information

### Short Description
**Character limit:** 80 characters
```
Book premium town car services instantly. Safe, reliable, professional drivers.
```

### Full Description
**Character limit:** 4000 characters
```
Town Car - Your Premium Transportation Solution

Book professional town car services with ease. Whether you need an airport transfer,
corporate transportation, or a special event ride, Town Car connects you with
experienced, professional drivers in premium vehicles.

KEY FEATURES:
✓ Instant Booking - Reserve your ride in seconds
✓ Real-time Tracking - Track your driver's location
✓ Professional Drivers - Vetted and experienced chauffeurs
✓ Premium Vehicles - Comfortable and well-maintained fleet
✓ Secure Payments - Multiple payment options including cards and digital wallets
✓ 24/7 Service - Available whenever you need us
✓ Transparent Pricing - Know your fare upfront
✓ Ride History - Easy access to past trips and receipts

PERFECT FOR:
• Airport transfers
• Corporate travel
• Special events
• City tours
• Long-distance trips

WHY CHOOSE TOWN CAR:
We prioritize your safety, comfort, and time. Our drivers undergo thorough background
checks and our vehicles are regularly inspected to ensure the highest standards.

Download now and experience premium transportation at your fingertips!

---
For support: support@towncar.com
Website: www.towncar.com
```

### App Category
- **Primary:** Maps & Navigation
- **Secondary:** Travel & Local

### Contact Information
- **Email:** support@towncar.com (Update this!)
- **Phone:** +1-XXX-XXX-XXXX (Update this!)
- **Website:** https://www.towncar.com (Update this!)

## 🔒 Privacy Policy

**Required:** You MUST have a privacy policy URL

**Sample structure:**
```
https://www.towncar.com/privacy-policy
```

**Must include:**
- What data you collect
- How you use the data
- How users can request data deletion
- Third-party services (Firebase, Google Maps, Stripe, etc.)

## 📋 Content Rating

Complete the questionnaire honestly. Common categories for ride-sharing apps:
- **Violence:** None
- **Sexual Content:** None
- **Language:** None
- **Controlled Substances:** None
- **Gambling:** None

## 🌍 Countries/Regions

Select where you want to make your app available:
- United States
- (Add other countries as needed)

## 💰 Pricing

- [ ] Free with in-app purchases
- [ ] Free (if no charges for rides)
- [ ] Paid (if upfront cost)

## 📊 Data Safety

Declare what data you collect:

### Location Data
- [x] Approximate location
- [x] Precise location
- **Purpose:** Core functionality, App functionality
- **Collection:** Required
- **Sharing:** No

### Personal Information
- [x] Name
- [x] Email address
- [x] Phone number
- **Purpose:** Account management, App functionality
- **Collection:** Required
- **Sharing:** No

### Financial Information
- [x] Payment info
- **Purpose:** In-app purchases
- **Collection:** Required
- **Sharing:** With payment processors (Stripe)

### App Activity
- [x] App interactions
- [x] In-app search history
- **Purpose:** Analytics, App functionality
- **Collection:** Required
- **Sharing:** No

## 🚀 Pre-Submission Checklist

- [ ] Built release AAB successfully
- [ ] Tested release build on device
- [ ] Prepared all required graphics (icon, feature graphic, screenshots)
- [ ] Written short and full descriptions
- [ ] Created privacy policy page
- [ ] Completed content rating questionnaire
- [ ] Filled out data safety form
- [ ] Set pricing and distribution
- [ ] Reviewed all information for accuracy
- [ ] Backed up keystore and key.properties

## 📤 Submission Steps

1. **Go to Play Console:** https://play.google.com/console
2. **Create App:**
   - Click "Create app"
   - Enter app name: "Town Car"
   - Select default language
   - Choose app or game: App
   - Choose free or paid
3. **Complete Setup:**
   - App access
   - Ads
   - Content rating
   - Target audience
   - News app
   - COVID-19 contact tracing or status apps
   - Data safety
   - Government apps
4. **Store Settings:**
   - App category
   - Store listing
   - Store settings
5. **Main Store Listing:**
   - Upload graphics
   - Enter descriptions
   - Add contact details
6. **Create Release:**
   - Go to Production → Create new release
   - Upload app-release.aab
   - Add release notes
   - Review and roll out

## 📧 Support Information

**Developer Email:** (Your email here)
**Support URL:** (Your support website)
**Privacy Policy URL:** (Your privacy policy URL)

## ⏱️ Review Timeline

- **Typical review time:** 1-7 days
- **App status:** Check in Play Console dashboard
- **Notifications:** Via email and Play Console

## 🔄 After Publication

- Monitor crash reports in Play Console
- Respond to user reviews
- Plan updates and improvements
- Track user acquisition and retention

## 📱 Version Management

**Current Version:**
- Version Name: 1.0.0
- Version Code: 1

**For updates:**
- Increment version code for each release
- Follow semantic versioning for version name
- Provide detailed release notes

---

## 🆘 Need Help?

**Play Console Help:** https://support.google.com/googleplay/android-developer/
**Flutter Documentation:** https://flutter.dev/docs/deployment/android

## 🎯 Quick Commands Reference

```cmd
# Build release AAB
flutter build appbundle --release

# Build release APK (for testing)
flutter build apk --release

# Check signing report
cd android
./gradlew signingReport

# Clean build
flutter clean

# Get dependencies
flutter pub get
```

---

**Last Updated:** October 2024
**App Version:** 1.0.0
