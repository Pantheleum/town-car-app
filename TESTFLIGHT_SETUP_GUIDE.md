# TestFlight Setup Guide - Town Car Apps

## Table of Contents
1. [Overview](#overview)
2. [Prerequisites](#prerequisites)
3. [App Store Connect Configuration](#app-store-connect-configuration)
4. [Build Upload Process](#build-upload-process)
5. [Tester Management](#tester-management)
6. [TestFlight Configuration](#testflight-configuration)
7. [Beta App Review](#beta-app-review)
8. [Troubleshooting](#troubleshooting)

---

## Overview

This guide covers the complete TestFlight setup process for both Town Car apps:
- **Town Car Customer App** - For end users booking car maintenance services
- **Town Car Admin App** - For staff managing appointments, customers, and operations

TestFlight allows up to 10,000 external beta testers and 100 internal testers per app.

---

## Prerequisites

### Required Accounts & Memberships
- [ ] **Apple Developer Account** ($99/year)
  - Account holder or Admin role required
  - Two-factor authentication enabled
- [ ] **Xcode 14.0+** installed on macOS
- [ ] **Valid development certificates and provisioning profiles**
- [ ] **App IDs created in Apple Developer Portal**

### Required Information
- Bundle IDs:
  - Customer App: `com.towncar.customer`
  - Admin App: `com.towncar.admin`
- App Names:
  - Customer App: "Town Car - Auto Maintenance"
  - Admin App: "Town Car Admin"
- Primary Language: English (US)
- Category: Business
- Privacy Policy URL: `https://towncar.com/privacy`
- Support URL: `https://towncar.com/support`

---

## App Store Connect Configuration

### Step 1: Create App Records

#### Customer App Setup

1. **Log in to App Store Connect**
   - Navigate to https://appstoreconnect.apple.com
   - Go to "My Apps"

2. **Create New App**
   - Click the "+" button → "New App"
   - Select **iOS**
   - App Name: `Town Car - Auto Maintenance`
   - Primary Language: `English (US)`
   - Bundle ID: Select `com.towncar.customer` (create if not exists)
   - SKU: `towncar-customer-001`
   - User Access: `Full Access`
   - Click "Create"

3. **Configure App Information**
   - Navigate to "App Information" section
   - **Subtitle**: `Professional Car Maintenance Booking`
   - **Category**:
     - Primary: `Business`
     - Secondary: `Lifestyle`
   - **Content Rights**: Check "Contains third-party content"
   - **Age Rating**: 4+
   - **Privacy Policy URL**: `https://towncar.com/privacy`

4. **Set Up Pricing and Availability**
   - Navigate to "Pricing and Availability"
   - Price: `Free`
   - Availability: `All territories`

#### Admin App Setup

Repeat the above steps with these modifications:
- App Name: `Town Car Admin`
- Bundle ID: `com.towncar.admin`
- SKU: `towncar-admin-001`
- Subtitle: `Staff Management Portal`
- Category: `Business` (Primary only)

---

### Step 2: App Store Connect Team Access

1. **Configure Users and Access**
   - Go to "Users and Access" in App Store Connect
   - Click "+" to add team members
   - Assign roles:
     - **Admin**: Full access (for project leads)
     - **App Manager**: Manage TestFlight and app metadata
     - **Developer**: Upload builds
     - **Marketing**: Edit app information

2. **Recommended Team Structure**
   ```
   - Admin: Project Manager
   - App Manager: QA Lead, Product Manager
   - Developer: iOS Developers
   - Marketing: Marketing Team
   ```

---

## Build Upload Process

### Step 1: Prepare Your Build

#### Update Build Configuration

1. **Open Xcode Project**
   ```bash
   cd town-car-customer-app/ios
   open Runner.xcworkspace
   ```

2. **Configure Build Settings**
   - Select Runner target
   - General tab:
     - Display Name: `Town Car`
     - Bundle Identifier: `com.towncar.customer`
     - Version: `1.0.0`
     - Build: `1` (increment for each upload)

3. **Update Info.plist**
   - Add required keys:
   ```xml
   <key>NSPhotoLibraryUsageDescription</key>
   <string>We need access to your photos to upload vehicle images</string>
   <key>NSCameraUsageDescription</key>
   <string>We need camera access to take photos of your vehicle</string>
   <key>NSLocationWhenInUseUsageDescription</key>
   <string>We need your location to find nearby service centers</string>
   ```

4. **Configure App Icons**
   - Assets.xcassets → AppIcon
   - Add all required icon sizes (1024x1024 for App Store)

---

### Step 2: Archive Your App

#### Using Flutter Build

1. **Clean Build**
   ```bash
   cd town-car-customer-app
   flutter clean
   flutter pub get
   ```

2. **Build iOS Release**
   ```bash
   flutter build ios --release
   ```

3. **Open in Xcode**
   ```bash
   cd ios
   open Runner.xcworkspace
   ```

#### Create Archive in Xcode

1. **Select Generic iOS Device**
   - From device dropdown, select "Any iOS Device (arm64)"

2. **Product → Archive**
   - Wait for archive to complete (5-10 minutes)
   - Organizer window will open

3. **Verify Archive**
   - Check build number and version
   - Ensure no warnings or errors

---

### Step 3: Upload to App Store Connect

1. **Distribute App**
   - In Organizer, click "Distribute App"
   - Select "App Store Connect"
   - Click "Next"

2. **Upload Options**
   - Select "Upload"
   - Click "Next"

3. **Distribution Options**
   - App Thinning: All compatible device variants
   - Rebuild from Bitcode: Yes (if applicable)
   - Include symbols: Yes (for crash reports)
   - Click "Next"

4. **Signing**
   - Automatically manage signing (recommended)
   - Or manually select provisioning profile
   - Click "Upload"

5. **Wait for Processing**
   - Upload time: 5-15 minutes
   - Processing time: 10-30 minutes
   - You'll receive email when ready

---

### Step 4: Verify Upload

1. **Check Build Status**
   - Log in to App Store Connect
   - Navigate to "My Apps" → Select App
   - Go to "TestFlight" tab
   - Builds should appear under "iOS Builds"

2. **Build Processing States**
   - Processing: Build is being processed by Apple
   - Missing Compliance: Export compliance required
   - Ready to Submit: Build ready for beta review
   - Testing: Build approved and available to testers

---

## Tester Management

### Internal Testing (Up to 100 Testers)

Internal testers can start testing immediately after build upload - no beta app review required.

#### Add Internal Testers

1. **Navigate to TestFlight**
   - App Store Connect → My Apps → Select App
   - TestFlight tab → Internal Testing

2. **Create Internal Testing Group**
   - Click "Internal Testing" in sidebar
   - Click "+" to add group
   - Group Name: `Town Car Team`
   - Enable automatic distribution (optional)

3. **Add Testers**
   - Click "+ " next to Testers
   - Enter email addresses (must be in App Store Connect team)
   - Testers automatically added

4. **Add Build to Group**
   - Select internal testing group
   - Click "+" next to Builds
   - Select latest build
   - Click "Add Build"

#### Internal Tester Onboarding

Testers will receive email with instructions to:
1. Install TestFlight app from App Store
2. Click invitation link in email
3. Accept invitation
4. Install beta app

---

### External Testing (Up to 10,000 Testers)

External testing requires beta app review (1-2 days).

#### Create External Testing Group

1. **Navigate to External Testing**
   - TestFlight tab → External Testing
   - Click "+" to create group
   - Group Name: `Beta Testers - Wave 1`

2. **Configure Group Settings**
   - Public Link: Enable for easy distribution
   - Automatic Updates: Enable to auto-distribute new builds
   - Maximum Testers: Set limit (e.g., 50 for Wave 1)

3. **Add Testers**

   **Method 1: Public Link**
   - Enable "Public Link"
   - Copy link and share via:
     - Email campaigns
     - Social media
     - Website

   **Method 2: Email Invitation**
   - Click "+" next to Testers
   - Enter email addresses (one per line)
   - First Name, Last Name (optional)
   - Click "Add"

4. **Add Build to External Group**
   - Select external testing group
   - Click "+" next to Builds
   - Select build
   - Fill out "Test Details" (required for review)

---

## TestFlight Configuration

### Beta App Information

This information is shown to testers in TestFlight.

#### Customer App - Beta Information

1. **Navigate to App Information**
   - App Store Connect → TestFlight → App Information

2. **Beta App Description** (Max 4,000 characters)
   ```
   Welcome to Town Car Beta!

   Town Car is your personal car maintenance assistant. Book appointments,
   track service history, and manage your vehicles - all from your phone.

   WHAT'S NEW IN THIS BETA
   - Complete appointment booking system
   - Real-time service tracking
   - Secure payment processing
   - Push notifications for appointment updates
   - Multi-vehicle management
   - Service history tracking

   WHAT TO TEST
   - Sign up and create your profile
   - Add your vehicle(s)
   - Browse available services
   - Book an appointment
   - Make a payment
   - Track appointment status
   - Review service history
   - Update your profile

   KNOWN ISSUES
   - None currently

   HOW TO PROVIDE FEEDBACK
   - Use TestFlight's screenshot feedback feature
   - Email bugs to beta@towncar.com
   - Fill out our feedback form: [link]

   PRIVACY & DATA
   This is a beta test. Your data is protected by our privacy policy:
   https://towncar.com/privacy

   Thank you for helping us build a better app!
   ```

3. **Feedback Email**
   - Enter: `beta@towncar.com`
   - All tester feedback will be sent here

4. **Marketing URL** (Optional)
   - Enter: `https://towncar.com/beta`
   - Shown in TestFlight app

5. **Privacy Policy URL**
   - Enter: `https://towncar.com/privacy`
   - Required for TestFlight

---

#### Admin App - Beta Information

**Beta App Description**:
```
Town Car Admin Beta - Staff Portal

This is the administrative app for Town Car staff members.
Manage appointments, customers, services, and operations.

WHAT TO TEST
- Dashboard overview and metrics
- Appointment management (view, edit, update status)
- Customer database management
- Service catalog management
- Staff management
- Inventory tracking
- Reports and analytics

REQUIRED ACCESS
This app requires admin credentials provided by your manager.

For support, contact: admin-support@towncar.com
```

---

### Test Information (External Testing Only)

Required for each build submitted to external testing.

#### What to Test

**Customer App**:
```
CRITICAL PATHS TO TEST
1. User Registration & Login
   - Sign up with email
   - Email verification
   - Login/logout
   - Password reset

2. Vehicle Management
   - Add new vehicle
   - Edit vehicle details
   - Delete vehicle
   - Switch between vehicles

3. Service Booking
   - Browse services
   - Select service
   - Choose date and time
   - Confirm booking

4. Payment Processing
   - Add payment method
   - Complete payment
   - View receipt
   - Payment history

5. Appointment Management
   - View appointments
   - Reschedule appointment
   - Cancel appointment
   - Track service status

ADDITIONAL TESTING
- Push notifications
- Profile editing
- Settings changes
- Service history
- Help and support sections

DEVICES TO TEST ON
- iPhone 12 and newer (iOS 14+)
- Various screen sizes
- Different network conditions (WiFi, 4G, 5G)
```

#### Test Notes (Internal Use)

```
BUILD 1 NOTES
- Initial beta release
- All core features implemented
- Payment integration with Stripe test mode
- Push notifications configured
- Sentry crash reporting enabled

FOCUS AREAS
- Payment flow stability
- Real-time appointment updates
- Notification delivery
- Overall app performance

BACKEND
- Staging API: https://api-staging.towncar.com
- 74 endpoints active
- Database: PostgreSQL on AWS RDS
```

---

## Beta App Review

### Submission Requirements

External testing builds must pass beta app review before testers can install.

#### Export Compliance

1. **Navigate to Build**
   - TestFlight → iOS Builds → Select build
   - Click "Provide Export Compliance Information"

2. **Answer Questions**
   - Does your app use encryption? **Yes**
   - Does your app qualify for exemption? **Yes**
   - Select exemption:
     - `Uses HTTPS/TLS` (standard encryption)
   - Click "Start Internal Testing"

#### Beta App Review Submission

1. **Add Build to External Group**
   - Select external testing group
   - Add build
   - Complete "Test Information"

2. **Submit for Review**
   - Review all information
   - Click "Submit for Review"

3. **Review Timeline**
   - Typical: 24-48 hours
   - Check status in TestFlight tab
   - Email notification when approved/rejected

4. **If Rejected**
   - Review rejection reason
   - Make necessary changes
   - Resubmit build

---

## Tester Experience

### Tester Onboarding Flow

1. **Receive Invitation Email**
   - From: App Store Connect
   - Subject: "You're invited to test [App Name]"

2. **Install TestFlight**
   - Tap "View in TestFlight" in email
   - Install TestFlight app if needed

3. **Accept Invitation**
   - TestFlight opens automatically
   - Tap "Accept"
   - Agree to terms

4. **Install Beta App**
   - Tap "Install"
   - Enter Apple ID password if prompted
   - App installs like normal App Store app

5. **Launch and Test**
   - App has orange "Beta" badge
   - Can send feedback via TestFlight

---

### Providing Feedback

Testers can provide feedback in multiple ways:

#### Method 1: Screenshot Feedback
1. Take screenshot in app
2. TestFlight captures screenshot
3. Add comments
4. Submit feedback

#### Method 2: Crash Reports
- Automatic when app crashes
- Includes stack trace and device info

#### Method 3: Email
- Email directly to feedback address
- Include device, iOS version, and steps to reproduce

---

## Managing Beta Testing

### Build Distribution

#### Automatic vs Manual Distribution

**Automatic Distribution** (Recommended for internal testing)
- New builds automatically sent to testers
- Testers notified via push notification
- Simplifies testing workflow

**Manual Distribution** (Recommended for external testing)
- Control which builds go to which groups
- Staged rollout capability
- More control over testing process

#### Best Practices

1. **Version Numbering**
   - Version: Major releases (1.0, 2.0)
   - Build: Increment each upload (1, 2, 3, 4...)
   - Example: Version 1.0, Build 5

2. **Build Notes**
   - Always include "What's New" for each build
   - Mention bug fixes
   - Highlight new features to test

3. **Group Strategy**
   ```
   Internal Testing:
   - Town Car Team (10 people) - All builds

   External Testing:
   - Beta Testers - Wave 1 (30 people) - Stable builds only
   - Beta Testers - Wave 2 (50 people) - After Wave 1 success
   - Beta Testers - Power Users (20 people) - Experimental features
   ```

---

### Monitoring Beta Testing

#### Key Metrics to Track

1. **Installation Metrics**
   - Invitations sent
   - Testers installed
   - Installation rate (%)

2. **Engagement Metrics**
   - Active testers
   - Session duration
   - Sessions per tester

3. **Feedback Metrics**
   - Crashes per session
   - Feedback items submitted
   - Screenshots submitted

4. **Build Metrics**
   - Builds uploaded
   - Builds in testing
   - Average testing duration

#### TestFlight Analytics

Access via App Store Connect → TestFlight → Activity

- **Installs**: Track installation over time
- **Sessions**: Monitor app usage
- **Crashes**: View crash rate and details
- **Feedback**: Read all tester feedback

---

## Troubleshooting

### Common Issues

#### Build Not Appearing in TestFlight

**Symptoms**: Build uploaded but not showing in TestFlight

**Solutions**:
1. Wait 10-30 minutes for processing
2. Check email for processing errors
3. Verify bundle ID matches App Store Connect
4. Ensure build version/number is unique
5. Check for missing compliance information

---

#### Testers Not Receiving Invitations

**Symptoms**: Testers added but no email received

**Solutions**:
1. Verify email addresses are correct
2. Check tester's spam folder
3. Ensure tester isn't already in another group
4. For internal testers: Must be in App Store Connect team
5. Resend invitation from TestFlight

---

#### Export Compliance Error

**Symptoms**: "Missing Compliance" status

**Solutions**:
1. Click on build in TestFlight
2. Provide Export Compliance Information
3. Answer encryption questions
4. Most apps: Use standard HTTPS exemption
5. Submit information

---

#### Beta Review Rejected

**Common Rejection Reasons**:

1. **Missing Privacy Policy**
   - Add privacy policy URL to App Information

2. **Insufficient Test Information**
   - Provide detailed "What to Test" instructions
   - Include test credentials if needed

3. **App Crashes on Launch**
   - Test build before submission
   - Check crash logs in Xcode Organizer

4. **Misleading Beta Information**
   - Ensure beta description matches app functionality
   - Don't promise features not yet implemented

---

#### Testers Can't Install App

**Symptoms**: "Unable to Install" error

**Solutions**:
1. Check device compatibility (iOS version, device type)
2. Verify device is registered (for ad-hoc builds)
3. Ensure TestFlight app is updated
4. Free up storage space on device
5. Try logging out/in to Apple ID

---

## Best Practices

### Pre-Upload Checklist

- [ ] App tested on real devices
- [ ] No crashes on launch
- [ ] Version and build numbers incremented
- [ ] App icons added (all sizes)
- [ ] Privacy descriptions in Info.plist
- [ ] Beta app description written
- [ ] Test information prepared
- [ ] Testers list ready

### During Beta Testing

- [ ] Monitor crash reports daily
- [ ] Respond to feedback within 24 hours
- [ ] Release new builds weekly
- [ ] Send update emails to testers
- [ ] Track key metrics
- [ ] Document all bugs found

### Post-Beta Success Criteria

- [ ] Crash-free rate > 99%
- [ ] All critical bugs fixed
- [ ] Positive feedback from majority
- [ ] Key features tested thoroughly
- [ ] At least 2 weeks of stable testing
- [ ] Ready for App Store submission

---

## Additional Resources

### Apple Documentation
- [TestFlight Overview](https://developer.apple.com/testflight/)
- [App Store Connect Help](https://help.apple.com/app-store-connect/)
- [TestFlight Beta Testing Guide](https://developer.apple.com/testflight/)

### Town Car Resources
- Beta Testing Plan: `BETA_TESTER_RECRUITMENT_PLAN.md`
- User Guide: `BETA_TESTING_USER_GUIDE.md`
- Feedback System: `FEEDBACK_COLLECTION_SYSTEM.md`

### Support Contacts
- Technical Issues: `dev@towncar.com`
- Beta Feedback: `beta@towncar.com`
- TestFlight Help: `testflight-support@towncar.com`

---

## Quick Reference

### Upload New Build
```bash
# Clean and build
flutter clean && flutter pub get
flutter build ios --release

# Open Xcode
cd ios && open Runner.xcworkspace

# Then: Product → Archive → Distribute
```

### Add Testers via CSV
```csv
First Name,Last Name,Email
John,Doe,john@example.com
Jane,Smith,jane@example.com
```

Upload via: TestFlight → Group → Testers → Import

### TestFlight URLs
- App Store Connect: https://appstoreconnect.apple.com
- TestFlight Public Link Format: https://testflight.apple.com/join/[CODE]

---

**Last Updated**: October 30, 2025
**Version**: 1.0
**Maintained By**: Town Car Development Team
