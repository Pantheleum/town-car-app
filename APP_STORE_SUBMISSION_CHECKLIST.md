# App Store Submission Checklist - Town Car Apps

## Overview
Complete checklist for submitting both Customer and Admin apps to iOS App Store and Google Play Store.

---

# iOS APP STORE - CUSTOMER APP

## Pre-Submission Preparation

### Code & Build
- [ ] All features complete and tested
- [ ] No crashes or critical bugs
- [ ] Tested on multiple iOS devices (iPhone, iPad if supported)
- [ ] Tested on different iOS versions (iOS 13+)
- [ ] App performance optimized (fast loading, smooth animations)
- [ ] Memory leaks fixed
- [ ] Network error handling implemented
- [ ] Offline mode gracefully handled
- [ ] All API endpoints working correctly
- [ ] Database migrations tested
- [ ] Push notifications working
- [ ] Deep links working (if applicable)
- [ ] Dark mode support (if applicable)
- [ ] Accessibility features tested

### Version & Build Configuration
- [ ] Version number set: 1.0.0
- [ ] Build number set: 1
- [ ] Bundle ID correct: com.towncar.customer
- [ ] Display name correct: Town Car
- [ ] App icon added (all sizes)
- [ ] Launch screen configured
- [ ] Supported orientations set
- [ ] Minimum iOS version set (iOS 13.0+)
- [ ] Required device capabilities defined
- [ ] Background modes configured (if needed)

### Code Signing
- [ ] Distribution certificate installed
- [ ] App Store provisioning profile created
- [ ] Provisioning profile selected in Xcode
- [ ] Automatic signing disabled (manual signing)
- [ ] Code signing identity set to "iOS Distribution"
- [ ] All targets signed correctly
- [ ] No signing errors in Xcode

### Build Process
- [ ] Scheme set to "Release"
- [ ] Archive created successfully (Product > Archive)
- [ ] Archive validated (no errors)
- [ ] Archive uploaded to App Store Connect
- [ ] Upload completed without errors
- [ ] Build processing completed on App Store Connect
- [ ] Build appears in App Store Connect

### Third-Party Services
- [ ] Firebase configured for production
- [ ] Stripe keys set to production (or test for initial review)
- [ ] Google Maps API key configured
- [ ] Push notification certificates uploaded
- [ ] All API keys valid and active
- [ ] Backend API pointing to production
- [ ] All third-party SDKs up to date

---

## App Store Connect Configuration

### App Information
- [ ] App name: "Town Car - Car Maintenance"
- [ ] Bundle ID selected: com.towncar.customer
- [ ] SKU set: towncar-customer-001
- [ ] Primary language: English (U.S.)
- [ ] Category - Primary: Lifestyle
- [ ] Category - Secondary: Productivity
- [ ] Subtitle: "Easy Car Service Booking"
- [ ] Privacy policy URL: https://towncar.com/privacy (accessible)
- [ ] Support URL: https://towncar.com/support (accessible)
- [ ] Marketing URL: https://towncar.com (accessible, optional)
- [ ] Copyright: © 2025 Town Car. All rights reserved.

### Store Listing Content
- [ ] App description written (compelling, clear, accurate)
- [ ] Keywords optimized (100 characters max, no spaces)
- [ ] Promotional text added (170 characters, can update without review)
- [ ] What's New: Version 1.0.0 release notes written
- [ ] App icon uploaded (1024 x 1024 px, no transparency)
- [ ] Screenshots uploaded - 6.7" iPhone (1290 x 2796 px) - REQUIRED
- [ ] Screenshots uploaded - 6.5" iPhone (optional but recommended)
- [ ] Screenshots uploaded - 5.5" iPhone (optional)
- [ ] Screenshots uploaded - iPad Pro (optional)
- [ ] Minimum 1 screenshot per required size
- [ ] Screenshots show actual app (no mockups or misleading images)
- [ ] Screenshots high quality, no pixelation
- [ ] Screenshots in correct order (first is most important)

### Pricing & Availability
- [ ] Price: Free (or price tier selected)
- [ ] Availability: All countries (or specific territories selected)
- [ ] Pre-order: Not enabled (or configured if using)
- [ ] Available on App Store: Checked
- [ ] Educational discount: Not applicable

### Age Rating
- [ ] Age rating questionnaire completed
- [ ] Expected rating: 4+
- [ ] No inappropriate content
- [ ] No gambling, violence, or adult content
- [ ] Rating displayed correctly

### App Privacy
- [ ] App Privacy section completed
- [ ] All data collection disclosed
- [ ] Data tracking: NO (unless using advertising)
- [ ] Contact Info: Name, Email, Phone Number (disclosed)
- [ ] User Content: Photos, Customer Support (disclosed)
- [ ] Identifiers: User ID, Device ID (disclosed)
- [ ] Purchases: Purchase History (disclosed)
- [ ] Location: Precise & Coarse Location (disclosed)
- [ ] Usage Data: Product Interaction (disclosed)
- [ ] Diagnostics: Crash Data, Performance Data (disclosed)
- [ ] Financial Info: Payment Info (disclosed)
- [ ] Privacy policy matches disclosed practices
- [ ] Third-party data sharing disclosed (Stripe, Firebase, Google Maps)

### Version Information
- [ ] Version number: 1.0.0
- [ ] Build selected (from uploaded builds)
- [ ] What's New text: Initial release description
- [ ] Version release: Manual release selected (recommended for v1.0)

### App Review Information
- [ ] Sign-in required: YES
- [ ] Demo account username: demo@towncar.com
- [ ] Demo account password: Demo123!
- [ ] Demo account tested and working
- [ ] Demo account has sample data
- [ ] Contact first name: [Provided]
- [ ] Contact last name: [Provided]
- [ ] Contact phone: [Provided with country code]
- [ ] Contact email: [Provided and monitored]
- [ ] Notes for reviewer: Detailed testing instructions provided
- [ ] Notes explain all features
- [ ] Notes include Stripe test card info
- [ ] Notes mention third-party services
- [ ] Attachment uploaded (if any)

### Export Compliance
- [ ] Export compliance questions answered
- [ ] Uses encryption: YES (standard HTTPS)
- [ ] Qualifies for exemption: YES
- [ ] No export documentation needed

### Content Rights
- [ ] Confirmed rights to all content
- [ ] No copyright violations
- [ ] No trademark infringements
- [ ] All images properly licensed

### Advertising Identifier
- [ ] IDFA usage declared: NO (if not using ads)
- [ ] If using ads: Purposes selected correctly

---

## Legal & Compliance

### Documentation
- [ ] Privacy policy published and accessible
- [ ] Privacy policy URL works without login
- [ ] Terms of service published and accessible
- [ ] Privacy policy covers all data collection
- [ ] Privacy policy in plain language
- [ ] Contact email for privacy requests active
- [ ] Account deletion method provided
- [ ] Data export method provided (if applicable)

### GDPR Compliance (if EU users)
- [ ] Legal basis for processing identified
- [ ] User rights explained
- [ ] Data retention periods defined
- [ ] Data processing agreements with third parties
- [ ] Cookie consent (if web app)

### CCPA Compliance (if California users)
- [ ] "Do Not Sell" notice (we don't sell data)
- [ ] Privacy policy includes CCPA section
- [ ] User rights disclosed
- [ ] Data request process defined

### COPPA Compliance
- [ ] Not targeting children under 13
- [ ] Age gate on signup (18+)
- [ ] No data collection from children

---

## Testing & QA

### Functional Testing
- [ ] All user flows tested end-to-end
- [ ] Login/signup works
- [ ] Password reset works
- [ ] Service browsing works
- [ ] Appointment booking works
- [ ] Payment processing works
- [ ] Appointment tracking works
- [ ] Vehicle management works
- [ ] Loyalty rewards works
- [ ] Push notifications work
- [ ] In-app chat works
- [ ] Profile editing works
- [ ] Settings work
- [ ] Logout works
- [ ] Account deletion works

### Edge Cases
- [ ] Poor network conditions handled
- [ ] Offline mode handled gracefully
- [ ] Invalid input validation works
- [ ] Empty states displayed properly
- [ ] Error messages clear and helpful
- [ ] Loading states implemented
- [ ] Retry mechanisms work
- [ ] Session expiration handled
- [ ] Permission denials handled

### Device Testing
- [ ] Tested on iPhone 15 Pro (or latest)
- [ ] Tested on iPhone SE (smaller screen)
- [ ] Tested on iPad (if supported)
- [ ] Tested on iOS 13 (minimum version)
- [ ] Tested on latest iOS version
- [ ] Tested in light mode
- [ ] Tested in dark mode (if supported)
- [ ] Tested with different accessibility settings

### Performance Testing
- [ ] App launches quickly (< 3 seconds)
- [ ] Screens load fast
- [ ] Smooth scrolling
- [ ] No memory leaks
- [ ] No excessive battery drain
- [ ] No excessive data usage
- [ ] Images load efficiently

---

## Final Pre-Submission Checks

### App Store Connect Review
- [ ] All green checkmarks in submission screen
- [ ] No yellow warnings (or warnings acknowledged)
- [ ] Build selected
- [ ] Screenshots preview looks correct
- [ ] App information preview looks correct
- [ ] Pricing and availability correct

### Demo Account Verification
- [ ] Demo account email confirmed
- [ ] Demo account can login
- [ ] Demo account has sample bookings
- [ ] Demo account has sample vehicles
- [ ] Demo account has loyalty points
- [ ] Test payment works with 4242 4242 4242 4242

### URL Verification
- [ ] Privacy policy URL loads
- [ ] Support URL loads
- [ ] Marketing URL loads (if provided)
- [ ] All URLs publicly accessible (no login)
- [ ] All URLs load quickly
- [ ] All URLs mobile-friendly

### Communication Setup
- [ ] App review contact email monitored
- [ ] Phone available during business hours
- [ ] Team ready to respond to reviewer questions
- [ ] Bug fix process ready if needed

---

## Submission

- [ ] Final review of all information
- [ ] Screenshots look perfect
- [ ] Description proofread (no typos)
- [ ] All team members notified
- [ ] **Submit for Review** button clicked
- [ ] Confirmation email received
- [ ] Status changed to "Waiting for Review"

---

# iOS APP STORE - ADMIN APP

## Checklist Items

**Same as Customer App with these differences:**

### App Information Changes
- [ ] App name: "Town Car Admin"
- [ ] Bundle ID: com.towncar.admin
- [ ] SKU: towncar-admin-001
- [ ] Category - Primary: Business
- [ ] Subtitle: "Service Center Management"

### Demo Account Changes
- [ ] Demo account: admin@towncar.com
- [ ] Password: Admin123!
- [ ] Account has business data

### Screenshots Changes
- [ ] Screenshots show admin interface (dashboard, appointments, customers, reports)
- [ ] 5 admin screenshots prepared and uploaded

**All other checklist items same as Customer App**

---

# GOOGLE PLAY STORE - CUSTOMER APP

## Pre-Submission Preparation

### Code & Build
- [ ] All features complete and tested
- [ ] No crashes or ANRs (App Not Responding)
- [ ] Tested on multiple Android devices (different manufacturers)
- [ ] Tested on different Android versions (API 21+)
- [ ] App performance optimized
- [ ] ProGuard/R8 configured for release
- [ ] No hardcoded sensitive data
- [ ] All API endpoints working
- [ ] Push notifications working (FCM)
- [ ] Deep links working

### Version Configuration
- [ ] Version name: 1.0.0
- [ ] Version code: 1 (integer, must increase with each release)
- [ ] Package name: com.towncar.customer (cannot change)
- [ ] App name: Town Car - Car Maintenance
- [ ] Min SDK version: 21 (Android 5.0)
- [ ] Target SDK version: 33 or 34 (latest)
- [ ] Compile SDK version: 33 or 34

### App Signing
- [ ] Upload key generated
- [ ] Key stored securely
- [ ] Key passwords stored securely
- [ ] Signing configured in android/key.properties
- [ ] AAB signed with upload key
- [ ] Play App Signing enrolled

### Build Process
- [ ] Flutter clean executed
- [ ] Dependencies updated
- [ ] AAB built: flutter build appbundle --release
- [ ] AAB located: build/app/outputs/bundle/release/app-release.aab
- [ ] AAB size reasonable (< 150 MB recommended)
- [ ] No build errors or warnings

### Third-Party Services
- [ ] Firebase configured for Android production
- [ ] Stripe Android SDK configured
- [ ] Google Maps API key for Android
- [ ] FCM configured for push notifications
- [ ] All API keys in production mode
- [ ] google-services.json included

---

## Play Console Configuration

### Create App
- [ ] Google Play Console account active
- [ ] App created in Play Console
- [ ] App name: Town Car - Car Maintenance
- [ ] Package name: com.towncar.customer
- [ ] Default language: English (United States)
- [ ] App or game: App
- [ ] Free or paid: Free
- [ ] Declarations accepted (policies, export laws)

### Store Listing
- [ ] App name: Town Car - Car Maintenance (max 50 chars)
- [ ] Short description: 80 characters, compelling
- [ ] Full description: Up to 4000 characters, detailed
- [ ] App icon: 512 x 512 px, 32-bit PNG, no transparency
- [ ] Feature graphic: 1024 x 500 px, JPEG or PNG
- [ ] Phone screenshots: 2-8 screenshots (1080 x 1920 px recommended)
- [ ] 7-inch tablet screenshots: Optional
- [ ] 10-inch tablet screenshots: Optional
- [ ] Screenshots show actual app
- [ ] Screenshots high quality
- [ ] App category: Lifestyle
- [ ] Tags: Up to 5 selected
- [ ] Contact email: support@towncar.com (monitored)
- [ ] Phone: [Your number] (optional)
- [ ] Website: https://towncar.com (optional)

### App Content

#### Content Rating
- [ ] Content rating questionnaire started
- [ ] IARC questionnaire completed honestly
- [ ] Violence: No
- [ ] Sexual content: No
- [ ] Language: No
- [ ] Controlled substances: No
- [ ] Gambling: No
- [ ] Miscellaneous: As applicable
- [ ] User interaction: Yes (chat)
- [ ] Location sharing: Yes
- [ ] Personal info sharing: Yes (booking)
- [ ] Rating certificate generated
- [ ] Expected rating: Everyone

#### Target Audience
- [ ] Target age: 18+ selected
- [ ] App not designed for children
- [ ] Not targeting children under 13
- [ ] Store presence: Not in Family category

#### Data Safety
- [ ] Data safety questionnaire completed
- [ ] Data collection: YES
- [ ] Data types disclosed:
  - [ ] Personal info (name, email, phone, address)
  - [ ] Financial info (payment, purchase history)
  - [ ] Location (approximate and precise)
  - [ ] Photos (optional)
  - [ ] Messages (chat)
  - [ ] App activity (interactions)
  - [ ] Device IDs
- [ ] Data sharing disclosed (Stripe, Firebase, Google Maps)
- [ ] Data usage purposes selected
- [ ] Encryption: YES
- [ ] Data deletion: YES
- [ ] Privacy policy URL: https://towncar.com/privacy

#### Privacy Policy
- [ ] Privacy policy URL: https://towncar.com/privacy
- [ ] URL accessible without login
- [ ] Privacy policy comprehensive
- [ ] Covers all data collection

#### App Access
- [ ] App requires login: YES
- [ ] Demo account provided
- [ ] Username: demo@towncar.com
- [ ] Password: Demo123!
- [ ] Testing instructions provided
- [ ] Instructions include Stripe test card

#### Ads
- [ ] Contains ads: NO (or YES if applicable)
- [ ] Ad providers disclosed (if applicable)

#### Government App
- [ ] Is government app: NO

---

### Production Release

#### Create Release
- [ ] Release track selected: Production
- [ ] Release name: 1.0.0
- [ ] Release notes written (in default language)
- [ ] Release notes in other languages (optional)

#### Upload App Bundle
- [ ] AAB uploaded successfully
- [ ] Upload processing completed
- [ ] No errors or critical warnings
- [ ] Supported devices reviewed
- [ ] APK sizes reviewed
- [ ] Permissions reviewed

#### Review Release Summary
- [ ] App bundles: 1 bundle uploaded
- [ ] Release name: 1.0.0
- [ ] Release notes: Included
- [ ] Version code: 1
- [ ] No warnings or errors

### Countries and Pricing
- [ ] Pricing: Free
- [ ] Countries: All selected (or specific countries)
- [ ] Distribution: Google Play

### Pre-launch Report
- [ ] Pre-launch report reviewed
- [ ] No crashes found (or crashes fixed)
- [ ] No ANRs found
- [ ] No security vulnerabilities
- [ ] Screenshots reviewed
- [ ] Accessibility issues addressed

---

## Legal & Compliance

### Policies
- [ ] App complies with Developer Program Policies
- [ ] App complies with Developer Distribution Agreement
- [ ] App complies with US export laws
- [ ] No policy violations

### Privacy
- [ ] Privacy policy complete and accessible
- [ ] Data safety questionnaire accurate
- [ ] All data collection disclosed
- [ ] Third-party data sharing disclosed
- [ ] User data protection implemented

### Content
- [ ] No inappropriate content
- [ ] No copyright violations
- [ ] No trademark violations
- [ ] All content original or licensed
- [ ] No hate speech or dangerous content

---

## Testing & QA

### Functional Testing (Android)
- [ ] All features tested on Android
- [ ] Login/signup works
- [ ] Service browsing works
- [ ] Booking flow works
- [ ] Payment works
- [ ] Appointment tracking works
- [ ] Push notifications work (FCM)
- [ ] All CRUD operations work

### Device Testing
- [ ] Tested on Pixel device
- [ ] Tested on Samsung device
- [ ] Tested on budget Android device
- [ ] Tested on tablet (if supported)
- [ ] Tested on Android 5.0 (min version)
- [ ] Tested on latest Android version

### Performance
- [ ] App starts quickly
- [ ] No ANRs
- [ ] Smooth performance
- [ ] Battery usage acceptable
- [ ] App size optimized

---

## Final Checks

### Play Console Review
- [ ] All sections complete (green checkmarks)
- [ ] Store listing looks good in preview
- [ ] All required fields filled
- [ ] No critical warnings

### Demo Account
- [ ] demo@towncar.com account works
- [ ] Account has sample data
- [ ] Can complete full booking flow
- [ ] Payment works with test card

### URLs
- [ ] Privacy policy URL loads
- [ ] Website URL loads (if provided)
- [ ] All URLs mobile-friendly

### Communication
- [ ] support@towncar.com monitored
- [ ] Team ready to respond to questions

---

## Submission

- [ ] Final review complete
- [ ] All information accurate
- [ ] Team notified
- [ ] **Start rollout to Production** clicked
- [ ] Confirmation received
- [ ] Status: In review

---

# GOOGLE PLAY STORE - ADMIN APP

## Checklist Items

**Same as Customer App with these differences:**

### App Information Changes
- [ ] App name: Town Car Admin
- [ ] Package name: com.towncar.admin
- [ ] Category: Business

### Demo Account Changes
- [ ] Demo account: admin@towncar.com
- [ ] Password: Admin123!

### Screenshots Changes
- [ ] Screenshots show admin features

**All other items same as Customer App**

---

# POST-SUBMISSION MONITORING

## Daily Checks (During Review)

- [ ] Check App Store Connect status (iOS)
- [ ] Check Play Console status (Android)
- [ ] Monitor contact email for reviewer questions
- [ ] Check phone for calls from Apple/Google
- [ ] Review crash reports (if any)
- [ ] Monitor social media for feedback

## Response Protocol

- [ ] Respond to reviewer questions within 24 hours
- [ ] Provide clear, detailed answers
- [ ] Fix bugs immediately if found
- [ ] Resubmit quickly if rejected
- [ ] Keep team informed of status

## If Rejected

- [ ] Read rejection reason carefully
- [ ] Identify exact issues
- [ ] Fix all issues mentioned
- [ ] Test fixes thoroughly
- [ ] Update metadata if needed
- [ ] Respond to reviewer (if response option available)
- [ ] Resubmit with explanation
- [ ] Note fix in "What's New" or "Notes for Reviewer"

## If Approved

- [ ] Verify app appears in stores
- [ ] Test download and installation
- [ ] Check store listing displays correctly
- [ ] Monitor initial reviews
- [ ] Respond to user reviews
- [ ] Track analytics and metrics
- [ ] Prepare launch announcement
- [ ] Celebrate!

---

# QUICK REFERENCE

## iOS Review Times
- **Average:** 24-48 hours
- **Range:** 1-3 days
- **First app:** May take longer

## Android Review Times
- **Average:** 1-3 days
- **Range:** 1-7 days
- **First app:** May take up to 7 days

## Contact Support

**Apple:**
- App Store Connect: https://appstoreconnect.apple.com
- Developer Support: https://developer.apple.com/contact/

**Google:**
- Play Console: https://play.google.com/console
- Developer Support: https://support.google.com/googleplay/android-developer

---

**Last Updated:** 2025-10-30
**Version:** 1.0
**Status:** Ready to Use
