# iOS App Store Submission Guide - Town Car Apps

## Overview
This guide provides step-by-step instructions for submitting both the Town Car Customer App and Town Car Admin App to the iOS App Store via App Store Connect.

---

## Prerequisites

### Required Accounts & Access
- [ ] Apple Developer Account (paid membership - $99/year)
- [ ] App Store Connect access
- [ ] Xcode 15+ installed
- [ ] macOS device for building
- [ ] Distribution certificates configured
- [ ] Provisioning profiles created

### Required Certifications
- [ ] iOS Distribution Certificate
- [ ] Push Notification Certificate (if using push notifications)
- [ ] App Store Provisioning Profile

---

## Customer App Configuration

### App Information

**App Name:** Town Car - Car Maintenance

**Bundle ID:** com.towncar.customer

**SKU:** towncar-customer-001

**Primary Language:** English (U.S.)

**Category:**
- Primary: Lifestyle
- Secondary: Productivity

**App Subtitle:** Easy Car Service Booking
(Max 30 characters, appears below app name on App Store)

**Keywords:** car maintenance, auto service, car repair, service center, appointment, vehicle, booking, garage, mechanic, oil change
(Max 100 characters, comma-separated, no spaces after commas)

**Support URL:** https://towncar.com/support
(Must be publicly accessible)

**Marketing URL:** https://towncar.com
(Optional but recommended)

**Privacy Policy URL:** https://towncar.com/privacy
(Required - must be publicly accessible)

**Age Rating:** 4+ (No Objectionable Content)

**App Store Version:** 1.0.0

**Build Number:** 1

**Copyright:** © 2025 Town Car. All rights reserved.

### Pricing & Availability

**Price:** Free (Tier 0)

**Availability:**
- All territories (or select specific countries)
- Available immediately upon approval

**App Store Availability:**
- [x] Available on the App Store
- [ ] Remove from sale (use only when removing app)

### App Review Information

**Sign-In Required:** Yes

**Demo Account Credentials:**
- Username: demo@towncar.com
- Password: Demo123!
- Additional notes: This demo account has sample bookings and service history

**Contact Information:**
- First Name: [Your First Name]
- Last Name: [Your Last Name]
- Phone Number: [Your Phone with country code]
- Email Address: [Your Email]

**Notes for Reviewer:**
```
Town Car is a car maintenance service booking application that allows users to:

1. Browse available car maintenance services
2. Book appointments with service centers
3. Track appointment status in real-time
4. Make secure payments via Stripe
5. View service history and vehicle information
6. Earn loyalty rewards points

TESTING INSTRUCTIONS:
1. Log in with demo account: demo@towncar.com / Demo123!
2. Browse services from the home screen
3. Select "Oil Change" service and book an appointment
4. View appointment details and tracking
5. Test payment with Stripe test card: 4242 4242 4242 4242, any future expiry, any CVC

BACKEND:
The app connects to a live production backend API at https://api.towncar.com
All features are fully functional and tested.

THIRD-PARTY SERVICES:
- Firebase (Authentication, Analytics, Push Notifications)
- Stripe (Payment Processing)
- Google Maps (Location Services)

No special configuration needed. All features work out of the box with demo account.
```

### Version Information

**What's New in This Version:**
```
Welcome to Town Car!

This is our initial release featuring:
• Quick and easy service booking
• Real-time appointment tracking
• Secure payment with Stripe
• Multiple vehicle management
• Service history tracking
• Loyalty rewards program
• Push notifications for updates
• In-app chat support

Download now and experience hassle-free car maintenance!
```

---

## Admin App Configuration

### App Information

**App Name:** Town Car Admin

**Bundle ID:** com.towncar.admin

**SKU:** towncar-admin-001

**Primary Language:** English (U.S.)

**Category:**
- Primary: Business
- Secondary: Productivity

**App Subtitle:** Service Center Management

**Keywords:** business, admin, management, appointments, customers, services, reports, dashboard, analytics, booking

**Support URL:** https://towncar.com/admin/support

**Marketing URL:** https://towncar.com/admin

**Privacy Policy URL:** https://towncar.com/privacy

**Age Rating:** 4+

**App Store Version:** 1.0.0

**Build Number:** 1

**Copyright:** © 2025 Town Car. All rights reserved.

### Distribution Options

Choose one of the following:

#### Option 1: Public App Store (Recommended for scalability)
- Available to all users
- Users can download and sign up
- Requires approval process

#### Option 2: TestFlight Beta Only
- Distribute to service centers via TestFlight
- Up to 10,000 testers
- Faster to deploy
- No App Store review needed

#### Option 3: Apple Business Manager
- Enterprise distribution
- Requires Apple Business Manager enrollment
- Custom app distribution

**Recommended:** Option 1 (Public) with restricted access via backend authentication

### Demo Account for Admin App

**Demo Account Credentials:**
- Username: admin@towncar.com
- Password: Admin123!
- Additional notes: Demo admin account with view-only access to sample data

**Notes for Reviewer:**
```
Town Car Admin is a service center management application for Town Car staff to:

1. View and manage appointment bookings
2. Track daily/weekly/monthly metrics
3. Manage customer database
4. Update service offerings
5. Process payments and refunds
6. Generate business reports
7. Manage staff and service centers

TESTING INSTRUCTIONS:
1. Log in with admin account: admin@towncar.com / Admin123!
2. View dashboard with business metrics
3. Navigate to Appointments to see bookings
4. Check Customers section for user database
5. View Reports for analytics

This is a business management tool connected to the same backend as the customer app.
No special configuration needed.
```

---

## App Store Connect Submission Process

### Step 1: Prepare Build in Xcode

1. **Update Version & Build Numbers**
   ```
   Open ios/Runner.xcworkspace in Xcode
   Select Runner target
   General tab > Identity section:
   - Version: 1.0.0
   - Build: 1
   ```

2. **Configure Signing**
   ```
   Signing & Capabilities tab:
   - Automatically manage signing: OFF
   - Team: [Your Team]
   - Provisioning Profile: [App Store Distribution Profile]
   - Signing Certificate: iOS Distribution
   ```

3. **Set Build Configuration to Release**
   ```
   Product > Scheme > Edit Scheme
   Run > Build Configuration: Release
   Archive > Build Configuration: Release
   ```

4. **Archive the App**
   ```
   Product > Archive
   Wait for archive to complete
   Organizer window will open
   ```

5. **Validate Archive**
   ```
   Select archive > Distribute App > App Store Connect > Next
   Select: Upload > Next
   Choose signing options (automatic or manual)
   Click: Validate
   Wait for validation to complete
   Fix any issues found
   ```

6. **Upload to App Store Connect**
   ```
   Distribute App > App Store Connect > Upload
   Wait for upload to complete (can take 10-30 minutes)
   ```

### Step 2: Create App in App Store Connect

1. **Log in to App Store Connect**
   - Visit: https://appstoreconnect.apple.com
   - Sign in with Apple Developer account

2. **Create New App**
   ```
   My Apps > + icon > New App

   Platform: iOS
   Name: Town Car - Car Maintenance
   Primary Language: English (U.S.)
   Bundle ID: com.towncar.customer
   SKU: towncar-customer-001
   User Access: Full Access

   Click: Create
   ```

3. **Fill App Information**
   - Navigate to: App Information (left sidebar)
   - Fill all required fields (see configuration above)
   - Save changes

### Step 3: Complete App Store Listing

1. **Prepare for Submission**
   - Navigate to: Version 1.0.0 > Prepare for Submission

2. **Upload Screenshots**
   - See IOS_SCREENSHOTS_REQUIREMENTS.md for details
   - Required for: 6.7", 6.5", 5.5" iPhone displays
   - Optional but recommended: iPad screenshots
   - Upload at least 1, maximum 10 per device type

3. **Enter Description**
   - Description: (See IOS_APP_DESCRIPTIONS.md)
   - Promotional Text: 170 character promotional message
   - Keywords: Comma-separated, max 100 characters
   - Support URL: Required
   - Marketing URL: Optional

4. **Complete General App Information**
   - App Icon: 1024x1024 PNG (no transparency)
   - Age Rating: Click "Edit" and answer questionnaire
   - Copyright: © 2025 Town Car
   - Version: 1.0.0
   - What's New: Release notes

5. **App Review Information**
   - Sign-in required: Yes
   - Demo account: Provide credentials
   - Contact information: Your details
   - Notes: Testing instructions

6. **Version Release**
   - Manually release this version (recommended for first release)
   - Or: Automatically release after approval

### Step 4: Select Build

1. **Wait for Build Processing**
   - After upload, build needs to process (10-60 minutes)
   - You'll receive email when processing completes

2. **Select Build**
   ```
   Scroll to "Build" section
   Click: "+ Select a build before you submit your app"
   Choose your uploaded build
   Click: Done
   ```

3. **Export Compliance**
   - Answer encryption questions
   - Most apps: "No" (unless implementing custom encryption)
   - Click: Continue

### Step 5: Privacy & Compliance

1. **Complete Privacy Details**
   - Navigate to: App Privacy
   - Click: Get Started
   - Answer all questions about data collection
   - See IOS_PRIVACY_DETAILS.md for specific answers

2. **Complete Content Rights**
   - Confirm you have rights to all content
   - Check boxes for compliance

3. **Advertising Identifier**
   - Does this app use the Advertising Identifier (IDFA)?
   - Answer: No (unless using ad networks)

### Step 6: Submit for Review

1. **Final Review**
   - Check all sections have green checkmarks
   - Review all information for accuracy
   - Verify screenshots and descriptions

2. **Submit**
   ```
   Click: Submit for Review (top right)
   Confirm submission
   ```

3. **Confirmation**
   - You'll receive email confirmation
   - Status changes to "Waiting for Review"

---

## Repeat Process for Admin App

Follow the same steps above for the Admin App with the Admin App configuration details.

**Key Differences:**
- Different Bundle ID: com.towncar.admin
- Different SKU: towncar-admin-001
- Different app name, subtitle, keywords
- Different screenshots (admin interface)
- Different demo account (admin credentials)
- Category: Business instead of Lifestyle

---

## App Status Meanings

**Prepare for Submission:** App info incomplete, build not selected, or not submitted

**Waiting for Review:** Submitted and in queue for review (1-2 days typical)

**In Review:** Apple reviewer is actively testing your app (usually 24-48 hours)

**Pending Developer Release:** Approved! Waiting for you to release manually

**Ready for Sale:** Live on App Store!

**Rejected:** Issues found during review - see Resolution Center for details

**Metadata Rejected:** App approved but metadata (description, screenshots) rejected

**Developer Removed from Sale:** You removed the app from sale

---

## Review Timeline

**Expected Times:**
- Processing: 10-60 minutes after upload
- Waiting for Review: 1-3 days
- In Review: 24-48 hours
- Total: 2-5 days on average

**Peak Times (slower reviews):**
- September-November (new iOS release)
- Monday mornings
- After holidays

**Best Times to Submit:**
- Tuesday-Thursday
- Early in the week
- Avoid major holidays

---

## Common Rejection Reasons & Solutions

### 1. Incomplete Information
**Reason:** Missing demo account, broken URLs, incomplete metadata

**Solution:**
- Provide working demo account
- Test all URLs before submission
- Complete all required fields

### 2. Crashes or Bugs
**Reason:** App crashes on reviewer's device

**Solution:**
- Test thoroughly on multiple devices
- Use TestFlight beta testing
- Check crash logs in Xcode Organizer

### 3. Performance Issues
**Reason:** App is slow, unresponsive, or has broken features

**Solution:**
- Optimize app performance
- Test on older devices
- Ensure all features work as described

### 4. Design Issues
**Reason:** UI doesn't follow Human Interface Guidelines

**Solution:**
- Follow iOS design patterns
- Use native iOS components
- Ensure consistent navigation

### 5. Privacy Policy Issues
**Reason:** Missing or inadequate privacy policy

**Solution:**
- Provide comprehensive privacy policy
- Ensure URL is accessible
- Cover all data collection practices

### 6. Payment Issues
**Reason:** Using non-Apple payment methods incorrectly

**Solution:**
- For digital goods: Use In-App Purchase
- For physical services: Stripe is acceptable
- Clearly describe what users pay for

### 7. Metadata Rejected
**Reason:** Screenshots don't match app, misleading descriptions

**Solution:**
- Use actual app screenshots
- Accurate descriptions
- Don't promise features not in app

---

## After Approval

### Release the App

1. **Manual Release (Recommended for v1.0)**
   ```
   App Store Connect > My Apps > [Your App]
   Status: Pending Developer Release
   Click: Release This Version
   ```

2. **Verify Live Status**
   - Check App Store on device after 2-24 hours
   - Search for "Town Car"
   - Download and test

### Post-Launch Monitoring

1. **App Analytics**
   - App Store Connect > Analytics
   - Monitor downloads, crashes, and usage

2. **Customer Reviews**
   - App Store Connect > Ratings and Reviews
   - Respond to user feedback

3. **Crash Reports**
   - Xcode > Organizer > Crashes
   - Fix critical issues in updates

4. **Updates**
   - For bug fixes: New build, increment build number
   - For new features: Increment version number
   - Repeat submission process

---

## Updating the App

### For Bug Fixes (1.0.1, 1.0.2, etc.)

1. Fix bugs in code
2. Increment version to 1.0.1
3. Archive and upload new build
4. Create new version in App Store Connect
5. Select new build
6. Update "What's New" with bug fix notes
7. Submit for review

### For New Features (1.1.0, 1.2.0, etc.)

1. Implement new features
2. Increment version to 1.1.0
3. Update screenshots if UI changed
4. Update description if needed
5. Archive and upload
6. Create new version
7. Provide detailed "What's New"
8. Submit for review

### Expedited Review

For critical bug fixes:
- App Store Connect > Version > App Review Information
- Click: Request Expedited Review
- Explain the critical issue
- Approval within 1-2 days (not guaranteed)

---

## Resources

**Official Documentation:**
- App Store Review Guidelines: https://developer.apple.com/app-store/review/guidelines/
- App Store Connect Help: https://help.apple.com/app-store-connect/
- Human Interface Guidelines: https://developer.apple.com/design/human-interface-guidelines/

**Tools:**
- App Store Connect: https://appstoreconnect.apple.com
- TestFlight: For beta testing
- Xcode Organizer: For crash logs and analytics

**Support:**
- Developer Forums: https://developer.apple.com/forums/
- Developer Support: https://developer.apple.com/support/

---

## Checklist Before Submission

- [ ] App tested thoroughly on multiple devices
- [ ] All features work correctly
- [ ] No crashes or major bugs
- [ ] Privacy policy published and accessible
- [ ] Support URL accessible
- [ ] Demo account created and tested
- [ ] Screenshots prepared (all required sizes)
- [ ] App description written and proofread
- [ ] Keywords optimized
- [ ] App icon prepared (1024x1024)
- [ ] Build uploaded and processed
- [ ] All App Store Connect fields completed
- [ ] Privacy details completed
- [ ] Export compliance answered
- [ ] Age rating appropriate
- [ ] Pricing set correctly
- [ ] Ready for review!

---

## Contact & Support

**For App Store Connect Issues:**
- Apple Developer Support: https://developer.apple.com/contact/

**For Town Car Specific Questions:**
- Development Team: dev@towncar.com
- Project Manager: pm@towncar.com

---

**Last Updated:** 2025-10-30
**Version:** 1.0
**Status:** Ready for Submission
