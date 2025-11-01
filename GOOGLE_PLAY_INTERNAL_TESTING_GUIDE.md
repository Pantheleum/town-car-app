# Google Play Internal Testing Guide - Town Car Apps

## Table of Contents
1. [Overview](#overview)
2. [Prerequisites](#prerequisites)
3. [Google Play Console Setup](#google-play-console-setup)
4. [Internal Testing Track](#internal-testing-track)
5. [Closed Testing Track](#closed-testing-track)
6. [Open Testing Track](#open-testing-track)
7. [Build Upload Process](#build-upload-process)
8. [Tester Management](#tester-management)
9. [Feedback Collection](#feedback-collection)
10. [Release Management](#release-management)
11. [Troubleshooting](#troubleshooting)

---

## Overview

This guide covers Google Play Console setup and testing for both Town Car Android apps:
- **Town Car Customer App** - Customer-facing booking application
- **Town Car Admin App** - Staff management portal

### Testing Tracks Overview

| Track | Max Testers | Review Required | Rollout Speed | Best For |
|-------|-------------|-----------------|---------------|----------|
| Internal | 100 | No | Instant | Dev team, QA |
| Closed | Unlimited | Yes (first time) | Hours | Beta testers |
| Open | Unlimited | Yes | Hours | Public beta |
| Production | Unlimited | Yes | Gradual | Live users |

---

## Prerequisites

### Required Accounts

- [ ] **Google Play Developer Account** ($25 one-time fee)
  - Account verified and active
  - Payment profile set up
- [ ] **Google Developer Account** access
  - Owner or Admin role for app creation
- [ ] **Android Studio** installed (latest stable version)
- [ ] **Flutter SDK** configured for Android

### Required Information

**Customer App**:
- **App Name**: Town Car - Auto Maintenance
- **Package Name**: `com.towncar.customer`
- **Category**: Business
- **Content Rating**: Everyone
- **Privacy Policy**: https://towncar.com/privacy
- **Support Email**: support@towncar.com

**Admin App**:
- **App Name**: Town Car Admin
- **Package Name**: `com.towncar.admin`
- **Category**: Business
- **Content Rating**: Everyone
- **Privacy Policy**: https://towncar.com/privacy
- **Support Email**: admin-support@towncar.com

---

## Google Play Console Setup

### Step 1: Create App Entry

#### Customer App Setup

1. **Navigate to Google Play Console**
   - Go to https://play.google.com/console
   - Sign in with developer account

2. **Create App**
   - Click "Create app"
   - Fill in details:
     - **App name**: `Town Car - Auto Maintenance`
     - **Default language**: English (United States)
     - **App or game**: App
     - **Free or paid**: Free
   - Accept declarations:
     - [ ] Developer Program Policies
     - [ ] US export laws
   - Click "Create app"

3. **Set Up App**
   - You'll be taken to the Dashboard
   - Complete the setup checklist items

---

#### Step 2: Configure Store Listing

1. **Navigate to Store Listing**
   - From left menu: Grow → Store presence → Main store listing

2. **App Details**

   **App name**: `Town Car - Auto Maintenance`

   **Short description** (80 characters):
   ```
   Book car maintenance appointments. Track service history. Manage vehicles.
   ```

   **Full description** (4,000 characters):
   ```
   PROFESSIONAL CAR MAINTENANCE AT YOUR FINGERTIPS

   Town Car makes car maintenance simple. Book appointments with trusted
   mechanics, track your service history, and keep all your vehicle
   information in one place.

   KEY FEATURES

   Easy Appointment Booking
   • Browse available services
   • Choose convenient time slots
   • Get instant confirmation
   • Receive appointment reminders

   Vehicle Management
   • Add multiple vehicles
   • Track maintenance history
   • Store service records
   • Set maintenance reminders

   Secure Payments
   • Pay directly in the app
   • Save payment methods
   • View detailed receipts
   • Track payment history

   Real-Time Updates
   • Track service progress
   • Get push notifications
   • Chat with service center
   • Receive completion alerts

   Service History
   • Complete maintenance records
   • Service recommendations
   • Export service reports
   • Share with mechanics

   WHY CHOOSE TOWN CAR?

   ✓ Trusted Service Centers - Vetted and verified mechanics
   ✓ Transparent Pricing - Know costs before you book
   ✓ Convenient Scheduling - Book 24/7 from your phone
   ✓ Quality Guarantee - Satisfaction guaranteed
   ✓ Save Time - No phone calls, no waiting

   SERVICES WE OFFER

   • Oil Changes
   • Brake Service
   • Tire Rotation
   • Engine Diagnostics
   • Battery Replacement
   • Transmission Service
   • AC Repair
   • And much more...

   PERFECT FOR

   • Busy professionals
   • Fleet managers
   • Families with multiple vehicles
   • Anyone who values convenience

   SECURITY & PRIVACY

   Your data is protected with industry-standard encryption.
   We never share your personal information.
   Read our privacy policy: https://towncar.com/privacy

   SUPPORT

   Need help? Contact us at support@towncar.com
   Visit: https://towncar.com/support

   Download Town Car today and experience hassle-free car maintenance!
   ```

3. **App Icon**
   - Size: 512 x 512 pixels
   - Format: 32-bit PNG with alpha
   - No transparency or rounded corners (Google adds these)
   - Upload your app icon

4. **Screenshots**

   **Required**:
   - Phone screenshots (minimum 2, maximum 8)
   - Size: 16:9 or 9:16 aspect ratio
   - Resolution: 1080 x 1920 pixels minimum

   **Recommended Screenshots**:
   1. Home screen with services
   2. Appointment booking flow
   3. Vehicle management
   4. Payment screen
   5. Service history
   6. Profile and settings

   **7-inch Tablet** (optional but recommended):
   - Minimum 2 screenshots
   - Size: 1920 x 1200 or 1200 x 1920 pixels

   **10-inch Tablet** (optional):
   - Minimum 2 screenshots
   - Size: 2560 x 1600 or 1600 x 2560 pixels

5. **Feature Graphic**
   - Size: 1024 x 500 pixels
   - Format: 32-bit PNG or JPEG
   - Showcases your app (used in Play Store promotions)

6. **Video** (Optional)
   - YouTube URL
   - App demo or promotional video
   - Recommended: 30-60 seconds

---

#### Step 3: Categorization

1. **App Category**
   - Category: `Business`
   - Tags: `Car Maintenance`, `Booking`, `Services`, `Automotive`

2. **Contact Details**
   - Email: `support@towncar.com`
   - Phone: `+1-XXX-XXX-XXXX` (optional)
   - Website: `https://towncar.com`

3. **Privacy Policy**
   - URL: `https://towncar.com/privacy`
   - Required for all apps

---

#### Step 4: Content Rating

1. **Navigate to Content Rating**
   - From left menu: Policy → App content → Content ratings

2. **Start Questionnaire**
   - Click "Start questionnaire"
   - Email: `support@towncar.com`

3. **Category**: Select `Utility, Productivity, Communication, or Other`

4. **Answer Questions**

   **Violence**:
   - Does your app depict realistic violence? **No**

   **Sexual Content**:
   - Does your app contain sexual content? **No**

   **Language**:
   - Does your app use strong language? **No**

   **Controlled Substances**:
   - Does your app reference drugs, alcohol, or tobacco? **No**

   **Gambling**:
   - Does your app simulate gambling? **No**

   **User Interaction**:
   - Can users interact with each other? **No** (or Yes if chat enabled)
   - Does app share user location? **Yes**
   - Can users make purchases? **Yes**

5. **Calculate Rating**
   - Review answers
   - Click "Calculate rating"
   - Rating will likely be **Everyone**

6. **Apply Rating**
   - Click "Apply rating"

---

#### Step 5: Target Audience and Content

1. **Navigate to Target Audience**
   - Policy → App content → Target audience

2. **Age Groups**
   - Select target age groups: `18 and over`

3. **Store Presence**
   - Is your app appealing to children? **No**

---

#### Step 6: Privacy and Security

1. **Data Safety**
   - Navigate: Policy → App content → Data safety
   - Click "Start"

2. **Data Collection**

   **Does your app collect or share user data?** Yes

   **Data Types Collected**:
   - [ ] Personal info (Name, email, phone)
   - [ ] Financial info (Payment info)
   - [ ] Location (Approximate location)
   - [ ] App activity (In-app actions)
   - [ ] Device ID (Device or other IDs)

3. **Data Usage**
   For each data type, specify:
   - **Is this data collected?** Yes
   - **Is this data shared with third parties?** (Specify)
   - **Is this data optional?** (Specify)
   - **Purpose**: App functionality, analytics, etc.

4. **Security Practices**
   - [ ] Data is encrypted in transit
   - [ ] Users can request data deletion
   - [ ] Committed to Play Families Policy

5. **Privacy Policy**
   - URL: `https://towncar.com/privacy`

---

#### Step 7: App Access

1. **Navigate to App Access**
   - Policy → App content → App access

2. **Is your app restricted?** No
   - App available to all users
   - No special instructions needed

3. **Demo Credentials** (if needed)
   - If app requires login, provide test account:
   ```
   Email: demo@towncar.com
   Password: TestDemo123!
   ```

---

#### Step 8: Ads Declaration

1. **Navigate to Ads**
   - Policy → App content → Ads

2. **Does your app contain ads?**
   - Select: **No** (or Yes if you have ads)

---

## Build Upload Process

### Step 1: Prepare Android Build

#### Update Build Configuration

1. **Update pubspec.yaml**
   ```yaml
   name: town_car_customer
   description: Professional car maintenance booking app
   version: 1.0.0+1

   environment:
     sdk: '>=3.0.0 <4.0.0'
   ```

2. **Update android/app/build.gradle**
   ```gradle
   android {
       namespace "com.towncar.customer"
       compileSdkVersion 34

       defaultConfig {
           applicationId "com.towncar.customer"
           minSdkVersion 21
           targetSdkVersion 34
           versionCode 1
           versionName "1.0.0"
       }

       signingConfigs {
           release {
               keyAlias keystoreProperties['keyAlias']
               keyPassword keystoreProperties['keyPassword']
               storeFile keystoreProperties['storeFile'] ? file(keystoreProperties['storeFile']) : null
               storePassword keystoreProperties['storePassword']
           }
       }

       buildTypes {
           release {
               signingConfig signingConfigs.release
               minifyEnabled true
               shrinkResources true
           }
       }
   }
   ```

3. **Create Keystore** (if not exists)
   ```bash
   keytool -genkey -v -keystore town-car-customer.keystore \
     -alias towncar-customer -keyalg RSA -keysize 2048 -validity 10000
   ```

   Save keystore file securely!

4. **Create key.properties**
   ```properties
   storePassword=YourStorePassword
   keyPassword=YourKeyPassword
   keyAlias=towncar-customer
   storeFile=../town-car-customer.keystore
   ```

   Add to `.gitignore`!

---

### Step 2: Build App Bundle

1. **Clean Project**
   ```bash
   cd town-car-customer-app
   flutter clean
   flutter pub get
   ```

2. **Build App Bundle (AAB)**
   ```bash
   flutter build appbundle --release
   ```

   Output: `build/app/outputs/bundle/release/app-release.aab`

3. **Verify Build**
   ```bash
   bundletool build-apks --bundle=build/app/outputs/bundle/release/app-release.aab \
     --output=app.apks \
     --mode=universal
   ```

---

### Step 3: Upload to Google Play Console

#### Create Release

1. **Navigate to Internal Testing**
   - From left menu: Testing → Internal testing
   - Click "Create new release"

2. **Upload App Bundle**
   - Click "Upload"
   - Select `app-release.aab`
   - Wait for upload (may take 5-10 minutes)

3. **Release Details**

   **Release name**: `1.0.0 (1)` (auto-generated)

   **Release notes** (required):
   ```
   Initial beta release

   NEW FEATURES
   • User registration and authentication
   • Vehicle management (add, edit, delete)
   • Service browsing and booking
   • Appointment scheduling
   • Secure payment processing
   • Push notifications
   • Service history tracking
   • Profile management

   TESTING FOCUS
   • Complete booking flow
   • Payment processing
   • Push notification delivery
   • Performance and stability

   KNOWN ISSUES
   • None currently

   Please report bugs to: beta@towncar.com
   ```

4. **Review Release**
   - Check for warnings
   - Resolve any issues
   - Click "Save"

5. **Start Rollout**
   - Click "Start rollout to Internal testing"
   - Confirm rollout
   - Release is now live (usually within minutes)

---

## Internal Testing Track

Internal testing is the fastest way to test with up to 100 testers. No Google Play review required.

### Setting Up Internal Testing

1. **Navigate to Internal Testing**
   - Testing → Internal testing

2. **Create Testers List**
   - Click "Testers" tab
   - Click "Create email list"
   - List name: `Town Car Dev Team`
   - Add emails (one per line):
     ```
     developer1@towncar.com
     developer2@towncar.com
     qa@towncar.com
     ```
   - Click "Save changes"

3. **Share Opt-In URL**
   - Copy the opt-in URL
   - Share with testers via email
   - Format: `https://play.google.com/apps/internaltest/XXXXXXXXXX`

---

### Internal Tester Onboarding

1. **Tester Receives Opt-In Link**
   - Click link on Android device
   - Must be signed in to Google Play with listed email

2. **Opt-In to Testing**
   - Tap "Become a tester"
   - Accept terms

3. **Install App**
   - Tap "Download it on Google Play"
   - Install app from Play Store
   - App has "Internal test" badge

4. **Start Testing**
   - Launch app
   - Test functionality
   - Report issues

---

## Closed Testing Track

Closed testing allows unlimited testers but requires app review for first release.

### Setting Up Closed Testing

1. **Navigate to Closed Testing**
   - Testing → Closed testing

2. **Create Testing Track**
   - Click "Create track" (if not exists)
   - Track name: Can create multiple tracks (Alpha, Beta, etc.)

3. **Create New Release**
   - Click "Create new release"
   - Upload AAB or promote from internal testing
   - Add release notes

4. **Manage Testers**

   **Method 1: Email Lists**
   - Click "Testers" tab
   - Create list: `Beta Testers - Wave 1`
   - Add emails (up to 2,000 per list)
   - No limit on number of lists

   **Method 2: Google Groups**
   - Create Google Group
   - Add members to group
   - Add group email to testers list
   - Easier management for large groups

5. **Countries**
   - Select countries for testing
   - Recommended: Start with your primary market
   - Can add more later

6. **Start Rollout**
   - Review release
   - Click "Start rollout to Closed testing"
   - First release requires app review (1-3 days)

---

### Closed Testing Features

#### Feedback Channel
- Testers can leave feedback directly in Play Store
- View feedback: Testing → Closed testing → Feedback

#### Pre-Launch Reports
- Automatically generated after upload
- Tests on multiple devices
- Checks for crashes, performance issues
- View: Release → Pre-launch reports

#### Staged Rollouts
- Roll out to percentage of testers first
- Example: 10% → 25% → 50% → 100%
- Monitor crash rate before full rollout

---

## Open Testing Track

Open testing is public - anyone can join without approval.

### Setting Up Open Testing

1. **Navigate to Open Testing**
   - Testing → Open testing

2. **Create New Release**
   - Similar to closed testing
   - Upload AAB or promote build

3. **Configure Open Testing**
   - No tester list required
   - Public opt-in URL generated
   - Share URL anywhere (website, social media, etc.)

4. **Set Maximum Testers** (Optional)
   - Limit number of testers
   - Useful for capacity planning

5. **Countries**
   - Select where test is available
   - Can limit to specific countries

---

## Tester Management

### Managing Tester Lists

#### Create Email List

1. **Navigate to Testers**
   - Select testing track
   - Click "Testers" tab

2. **Create List**
   - Click "Create email list"
   - Name: Descriptive name (e.g., "Beta Wave 1")
   - Add emails

3. **CSV Import**
   - Prepare CSV:
     ```csv
     john@example.com
     jane@example.com
     test@example.com
     ```
   - Click "Upload CSV"
   - Select file
   - Confirm import

#### Using Google Groups

1. **Create Google Group**
   - Go to https://groups.google.com
   - Create group: `towncar-beta-testers@googlegroups.com`

2. **Add Members**
   - Invite members via email
   - Members accept invitation

3. **Add to Play Console**
   - In testers list
   - Add group email: `towncar-beta-testers@googlegroups.com`
   - All group members get access

---

### Tester Communications

#### Welcome Email Template

Subject: Welcome to Town Car Beta Testing!

```
Hi [Name],

Thank you for joining Town Car's beta testing program!

GETTING STARTED

1. Click this link on your Android device:
   [Opt-in URL]

2. Tap "Become a tester"

3. Tap "Download it on Google Play"

4. Install and launch the app

WHAT TO TEST

• Sign up and create your profile
• Add a vehicle
• Browse services and book an appointment
• Complete a payment
• Track your appointment status
• Explore all app features

HOW TO PROVIDE FEEDBACK

• In Google Play Store, tap "Send feedback"
• Email us at: beta@towncar.com
• Fill out our feedback form: [link]

IMPORTANT INFO

• This is beta software - expect bugs!
• Your feedback is invaluable
• Testing period: 2-4 weeks
• All data is test data (use test payment methods)

NEED HELP?

Email: beta-support@towncar.com
FAQ: https://towncar.com/beta-faq

Thank you for helping us build a better app!

The Town Car Team
```

---

## Feedback Collection

### Play Store Feedback

1. **Access Feedback**
   - Testing → [Track] → Feedback tab
   - View all tester feedback

2. **Respond to Feedback**
   - Click on feedback item
   - Reply directly to tester
   - Mark as resolved

3. **Export Feedback**
   - Download as CSV
   - Analyze trends
   - Share with team

---

### Crash Reports

1. **Navigate to Vitals**
   - Quality → Android vitals → Crashes & ANRs

2. **View Crashes**
   - See crash rate
   - Stack traces
   - Device info
   - Android versions affected

3. **Firebase Crashlytics** (Recommended)
   - More detailed crash reports
   - Real-time alerts
   - Better symbolication
   - See: `CRASH_REPORTING_SETUP.md`

---

## Release Management

### Promoting Builds

Promote builds between tracks without re-uploading:

1. **Internal → Closed**
   - Closed testing → Create release
   - Click "Promote release"
   - Select internal testing build
   - Update release notes
   - Save and rollout

2. **Closed → Open**
   - Similar process
   - Promote from closed testing

3. **Open → Production**
   - Promote from open testing
   - Requires production review

---

### Staged Rollouts

Gradually roll out to percentage of users:

1. **Create Release**
   - Prepare release as normal

2. **Set Rollout Percentage**
   - Before starting rollout
   - Select percentage: 10%, 25%, 50%, etc.

3. **Monitor Metrics**
   - Watch crash rate
   - Monitor feedback
   - Check performance metrics

4. **Increase Rollout**
   - If stable, increase percentage
   - Manage releases → Increase rollout

5. **Halt Rollout** (if needed)
   - If critical issues found
   - Manage releases → Halt rollout
   - Fix issues, upload new build

---

### Version Management

#### Version Code
- Integer that must increase with each release
- Example: 1, 2, 3, 4...
- Never reuse version codes

#### Version Name
- User-facing version string
- Example: 1.0.0, 1.0.1, 1.1.0
- Follows semantic versioning

#### Best Practices
```
Version 1.0.0 Build 1   → Initial release
Version 1.0.1 Build 2   → Bug fixes
Version 1.0.2 Build 3   → More bug fixes
Version 1.1.0 Build 4   → New features
Version 2.0.0 Build 5   → Major update
```

---

## Troubleshooting

### Common Issues

#### Upload Failed - Duplicate Package

**Error**: "You uploaded an APK or Android App Bundle with the same version code"

**Solution**:
1. Increment version code in `build.gradle`
2. Rebuild: `flutter build appbundle`
3. Upload new bundle

---

#### Testers Can't Find App

**Symptoms**: Tester opted in but can't find app in Play Store

**Solutions**:
1. Ensure tester is signed in with correct Google account
2. Check if tester's email is in the list
3. Verify tester's country is in allowed countries list
4. Wait 15-30 minutes after adding tester
5. Have tester re-click opt-in URL

---

#### App Not Installing

**Symptoms**: Download starts but app won't install

**Solutions**:
1. Check device Android version (must meet minSdkVersion)
2. Free up storage space
3. Clear Google Play Store cache
4. Check for conflicting package (if installed from other source)

---

#### Pre-Launch Report Failures

**Symptoms**: Pre-launch report shows crashes

**Solutions**:
1. Review stack traces
2. Test on similar device configurations
3. Fix crashes before rolling out
4. Some pre-launch failures are false positives (investigate each)

---

#### Version Code Conflict

**Error**: "Version code X has already been used"

**Solution**:
1. You cannot reuse version codes
2. Increment version code by 1
3. Rebuild and re-upload

---

## Best Practices

### Pre-Upload Checklist

- [ ] App tested on multiple devices
- [ ] No crashes or critical bugs
- [ ] Version code incremented
- [ ] Version name updated
- [ ] Keystore and key.properties secured
- [ ] Release notes prepared
- [ ] Screenshots updated (if needed)
- [ ] Privacy policy accessible

---

### During Testing

- [ ] Monitor crash rate daily
- [ ] Respond to feedback within 48 hours
- [ ] Weekly builds with fixes
- [ ] Keep testers informed of progress
- [ ] Track key performance metrics
- [ ] Document all issues found

---

### Security

- [ ] Never commit keystore to git
- [ ] Store keystore securely (multiple backups)
- [ ] Use strong keystore passwords
- [ ] Restrict access to signing keys
- [ ] Enable Play App Signing (recommended)

---

## Admin App Setup

Repeat all steps above for the Admin App with these modifications:

**Package Name**: `com.towncar.admin`

**Store Listing**:
- App Name: `Town Car Admin`
- Short Description: `Staff portal for Town Car service management and operations`

**Target Audience**:
- This app is for staff only
- Use Closed Testing exclusively
- Do not use Open Testing
- Add only staff email addresses

**App Access**:
- Provide admin test credentials:
  ```
  Email: admin-demo@towncar.com
  Password: AdminDemo123!
  ```

---

## Quick Reference

### Build and Upload Commands

```bash
# Customer App
cd town-car-customer-app
flutter clean && flutter pub get
flutter build appbundle --release

# Admin App
cd town-car-admin-app
flutter clean && flutter pub get
flutter build appbundle --release
```

### Important URLs

- Google Play Console: https://play.google.com/console
- Internal Testing Opt-in: Get from console after setup
- Closed Testing Opt-in: Get from console after setup

### Support Contacts

- Customer App Issues: `support@towncar.com`
- Admin App Issues: `admin-support@towncar.com`
- Beta Testing: `beta@towncar.com`

---

**Last Updated**: October 30, 2025
**Version**: 1.0
**Maintained By**: Town Car Development Team
