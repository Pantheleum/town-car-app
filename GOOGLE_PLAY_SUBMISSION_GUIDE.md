# Google Play Store Submission Guide - Town Car Apps

## Overview
Complete guide for submitting Town Car Customer and Admin apps to Google Play Store via Google Play Console.

---

## Prerequisites

### Required Accounts
- [x] Google Play Developer Account ($25 one-time fee)
- [x] Google account with Play Console access
- [x] Payment profile set up (for paid apps or in-app purchases)

### Required Files
- [x] App Bundle (AAB) file - signed for release
- [x] Screenshots (phone, tablet optional)
- [x] Feature graphic (1024 x 500 px)
- [x] App icon (512 x 512 px)
- [x] Privacy policy URL

---

## CUSTOMER APP CONFIGURATION

### App Details

**App Name:** Town Car - Car Maintenance
(Max 50 characters - currently 27)

**Package Name:** com.towncar.customer
(Cannot be changed after publication - choose carefully)

**Default Language:** English (United States)

**App Category:** Lifestyle

**Tags:** car, maintenance, auto, service, booking, appointment, vehicle, repair, mechanic

**Contact Details:**
- Email: support@towncar.com (publicly visible)
- Phone: [Your Phone Number] (optional, publicly visible)
- Website: https://towncar.com (optional)

**External Marketing (Optional):**
- Marketing website, video, or other promotional materials

---

### Store Listing

#### Short Description
(Max 80 characters)

```
Book car maintenance, track services, earn rewards. Professional & convenient!
```
(79 characters)

#### Full Description
(Max 4000 characters - see GOOGLE_PLAY_APP_DESCRIPTIONS.md for full text)

```
Town Car - Professional Car Maintenance Made Easy

Book car service appointments in seconds! Town Car connects you with professional certified technicians for all your vehicle maintenance needs.

[Full description from GOOGLE_PLAY_APP_DESCRIPTIONS.md]
```

---

### Graphics Assets

#### App Icon
- **Size:** 512 x 512 px
- **Format:** 32-bit PNG
- **No transparency:** Required
- **Design:** Same as iOS icon, square format
- **File:** app_icon_512.png

#### Feature Graphic
- **Size:** 1024 x 500 px
- **Format:** JPEG or 24-bit PNG
- **Required:** Yes
- **Design:** Promotional banner for app listing
- **Content:** App logo, tagline "Your Car's Best Friend", key feature icons
- **File:** feature_graphic_1024x500.png

#### Screenshots

**Phone Screenshots (REQUIRED):**
- **Minimum Size:** 320 px minimum dimension
- **Maximum Size:** 3840 px maximum dimension
- **Recommended:** 1080 x 1920 px (standard Android phone)
- **Aspect Ratio:** 16:9 to 9:16
- **Format:** JPEG or PNG (no alpha/transparency)
- **Count:** Minimum 2, maximum 8
- **Recommended:** 5 screenshots (same as iOS content)

**7-inch Tablet (Optional but recommended):**
- Size: 1200 x 1920 px
- Count: Up to 8

**10-inch Tablet (Optional):**
- Size: 1600 x 2560 px
- Count: Up to 8

**TV Screenshots (Optional - if TV support added):**
- Size: 1920 x 1080 px

**Wear OS (Optional - if watch app added):**
- Size: 384 x 384 px

See GOOGLE_PLAY_SCREENSHOTS_REQUIREMENTS.md for details.

---

### Categorization

**Application Type:** Application (not Game)

**Category:** Lifestyle
(Other options: Auto & Vehicles, Business, Productivity)

**Tags (up to 5):**
1. car maintenance
2. auto service
3. car booking
4. vehicle service
5. auto repair

**Content Rating:**
- Complete questionnaire (see GOOGLE_PLAY_CONTENT_RATING.md)
- Expected: Everyone or PEGI 3

---

### Contact Details

**Email:** support@towncar.com
(Publicly visible, must be monitored)

**Phone:** [Your Phone Number]
(Optional but recommended, with country code: +1-XXX-XXX-XXXX)

**Website:** https://towncar.com
(Optional but recommended)

---

### Privacy Policy

**Privacy Policy URL:** https://towncar.com/privacy
(Required, must be accessible without login)

**Data Safety Section:**
Complete Data Safety questionnaire (similar to iOS App Privacy):
- Data collected and shared
- Security practices
- Data retention and deletion
- See detailed answers in GOOGLE_PLAY_DATA_SAFETY.md

---

## Google Play Console Setup Process

### Step 1: Create Application

1. **Sign in to Google Play Console**
   - Visit: https://play.google.com/console
   - Sign in with Google account

2. **Create App**
   ```
   All apps > Create app

   App details:
   - App name: Town Car - Car Maintenance
   - Default language: English (United States)
   - App or game: App
   - Free or paid: Free

   Declarations:
   [x] Developer Program Policies
   [x] US export laws

   Create app
   ```

3. **Set Up App**
   - Dashboard shows checklist of tasks to complete
   - Complete all required tasks before publishing

---

### Step 2: Set Up Store Listing

1. **Navigate to:** Grow > Store presence > Main store listing

2. **App Details:**
   - App name: Town Car - Car Maintenance
   - Short description: (80 characters)
   - Full description: (4000 characters max)

3. **App Icon:**
   - Upload: 512 x 512 px PNG

4. **Feature Graphic:**
   - Upload: 1024 x 500 px PNG/JPEG

5. **Phone Screenshots:**
   - Upload: 2-8 screenshots (1080 x 1920 px)
   - Order: Screenshots appear in order uploaded

6. **Optional Graphics:**
   - Tablet screenshots (7" and 10")
   - Promo video (YouTube URL)

7. **Categorization:**
   - App category: Lifestyle
   - Tags: Select up to 5

8. **Contact Details:**
   - Email: support@towncar.com
   - Phone: [Your number]
   - Website: https://towncar.com

9. **Save Draft**

---

### Step 3: Complete App Content

#### 1. Content Rating

Navigate to: Policy > App content > Content rating

**Complete IARC Questionnaire:**
- Answer all questions honestly
- See GOOGLE_PLAY_CONTENT_RATING.md for recommended answers
- Expected rating: Everyone

**Submit for Rating:**
- Receive rating certificate
- Rating appears on store listing

#### 2. Target Audience and Content

Navigate to: Policy > App content > Target audience

**Target Age Groups:**
- Primary: 18+ (Adult)
- App not designed for children under 13

**Store Presence:**
- [x] Do not show in Family category
- Not a teacher-approved app

#### 3. News Apps

**Is this a news app?** No

#### 4. COVID-19 Contact Tracing and Status Apps

**Is this app related to COVID-19?** No

#### 5. Data Safety

Navigate to: Policy > App content > Data safety

**Complete questionnaire about:**
- Data collection (what you collect)
- Data sharing (who you share with)
- Security practices (encryption, etc.)
- Data deletion (how users can delete)

See detailed answers in data safety section below.

#### 6. Privacy Policy

**Privacy policy URL:** https://towncar.com/privacy
- Must be accessible without login
- Must cover all data collection

#### 7. Ads

**Does your app contain ads?** No (if no ads)
**If yes:** Select ad providers

#### 8. App Access

**Does your app require special access?**
- For testing: Provide demo account
- Email: demo@towncar.com
- Password: Demo123!
- Instructions: See testing section below

**Restricted Access:** No (public app)

#### 9. Government Apps

**Is this a government app?** No

---

### Step 4: Create Release

#### 1. Select Release Track

Navigate to: Release > Production

**Options:**
- **Internal testing:** Up to 100 testers, immediate publishing
- **Closed testing:** Up to limited testers, faster review
- **Open testing:** Anyone can join, pre-launch
- **Production:** Public release

**For first release:** Start with **Production** (or Closed testing for beta)

#### 2. Create Release

**Click:** Create new release

**Release Details:**

**Release Name:** 1.0.0 (or auto-generated)

**Release Notes:**
```
Initial release of Town Car!

New features:
• Quick service booking
• Real-time appointment tracking
• Secure payments with Stripe
• Multiple vehicle management
• Service history tracking
• Loyalty rewards program
• Push notifications
• In-app chat support

Download now and experience hassle-free car maintenance!
```

(Can provide in multiple languages)

---

### Step 5: Upload App Bundle

#### 1. Build App Bundle

**In your Flutter project:**

```bash
# Clean previous builds
flutter clean

# Get dependencies
flutter pub get

# Build release AAB
flutter build appbundle --release

# AAB file location:
# build/app/outputs/bundle/release/app-release.aab
```

**Important:** Ensure app is signed with upload key (configured in android/key.properties)

#### 2. Upload AAB

**In Play Console:**
- Click: **Upload** in App bundles section
- Select: build/app/outputs/bundle/release/app-release.aab
- Wait for upload and processing

**Processing:**
- Google scans for security issues
- Generates APKs for different device configurations
- May take 10-30 minutes

#### 3. Review Bundle Details

After processing:
- **Supported devices:** Review device compatibility
- **APK sizes:** See size for different configurations
- **Permissions:** Review requested permissions
- **SDK versions:** Verify min/target SDK

**Fix any warnings or errors before continuing**

---

### Step 6: Review and Publish

#### 1. Review Release

**Check all sections are complete:**
- [x] App bundles uploaded and processed
- [x] Release notes added
- [x] No critical warnings

#### 2. Review App Content

**Ensure all completed:**
- [x] Content rating
- [x] Target audience
- [x] Data safety
- [x] Privacy policy
- [x] App access (demo account if needed)

#### 3. Pricing and Distribution

Navigate to: Release > Production > Countries/regions

**Price:** Free (or set price)

**Countries/Regions:**
- Select all countries (recommended)
- Or specific countries

**Distribute on:**
- [x] Google Play
- [ ] Wear OS (if applicable)
- [ ] Android TV (if applicable)
- [ ] Android Auto (if applicable)

**Content guidelines:**
- [x] Complies with Developer Program Policies
- [x] Complies with US export laws
- [x] App is free of malware

#### 4. Submit for Review

**Final check:**
- Review all information
- Ensure everything is accurate
- Confirm demo account works

**Click:** Start rollout to Production

**Confirmation:**
- App submitted for review
- Receive email confirmation
- Status: In Review

---

## Data Safety Section (Detailed)

### Data Collection

**Does your app collect user data?** YES

**Data Types Collected:**

#### Personal Info
- [x] Name
- [x] Email address
- [x] Phone number
- [x] User IDs (account ID)
- [x] Address (optional)

#### Financial Info
- [x] Payment info (via Stripe)
- [x] Purchase history

#### Location
- [x] Approximate location (city-level)
- [x] Precise location (optional, with permission)

#### Photos and Videos
- [x] Photos (vehicle photos - optional)

#### Messages
- [x] Other in-app messages (chat support)

#### App Activity
- [x] App interactions
- [x] In-app search history
- [x] Other user-generated content (service notes)

#### Device or Other IDs
- [x] Device or other IDs

---

### Data Usage

**For each data type, specify:**

**Is this data shared with third parties?**
- YES for: Payment info (Stripe), Analytics (Firebase)
- NO for: Most personal data (kept internal)

**Is this data collected?**
- YES for all types listed above

**Why is this data collected?**
- App functionality: Most data
- Analytics: Usage data
- Fraud prevention: Transaction data
- Account management: Personal info
- Personalization: Preferences

**Is this data transferred encrypted?**
- YES (all data encrypted in transit)

**Can users request data deletion?**
- YES (account deletion in settings)

---

### Security Practices

**Does your app use encryption?**
- YES (HTTPS, TLS encryption)

**Do you provide a way for users to request data deletion?**
- YES (in-app account deletion + email request)

**Does your app commit to following Google Play's Families Policy?**
- NO (not targeting children under 13)

**Does your data handling comply with the Developer Privacy Policy?**
- YES

---

## App Access Requirements

### Demo Account (If App Requires Login)

**App requires login?** YES

**Provide demo account:**
- Username/Email: demo@towncar.com
- Password: Demo123!
- Additional instructions: See testing instructions

**Testing Instructions:**
```
Demo Account: demo@towncar.com / Demo123!

To test the app:
1. Login with demo account
2. Browse services on home screen
3. Book an appointment:
   - Select a service
   - Choose a vehicle (or add new one)
   - Pick date and time
   - Confirm booking
4. Test payment with Stripe test card: 4242 4242 4242 4242
5. View appointment in "Appointments" tab
6. Explore other features: Vehicles, Rewards, Profile

The app connects to a live production backend. All features are fully functional.
```

---

## Admin App Configuration

### App Details (Admin)

**App Name:** Town Car Admin

**Package Name:** com.towncar.admin

**Category:** Business

**Target Audience:** Business professionals, service center managers

**Most configuration same as Customer App**

**Key Differences:**
- Different screenshots (business dashboard, appointments management)
- Different description (business-focused)
- Different demo account (admin@towncar.com / Admin123!)
- Business category instead of Lifestyle

---

## Review Timeline

### Expected Times

**Review Process:**
- Submission to review: Immediate
- In review: 1-7 days (average 1-3 days)
- First app: May take longer (up to 7 days)
- Updates: Usually faster (1-2 days)

**Status Updates:**
- Email notifications for status changes
- Check Play Console for current status

**Approval:**
- If approved: Live within hours
- If rejected: Fix issues and resubmit

---

## Common Rejection Reasons

### 1. Policy Violations

**Reasons:**
- Misleading store listing
- Inappropriate content
- Privacy policy missing/inadequate
- Permissions not explained

**Solutions:**
- Accurate descriptions and screenshots
- Comprehensive privacy policy
- Explain why permissions are needed

### 2. Quality Issues

**Reasons:**
- Crashes on testers' devices
- Broken functionality
- Poor user experience

**Solutions:**
- Test on multiple devices
- Fix all crashes
- Use Pre-launch report in Play Console

### 3. Missing Information

**Reasons:**
- Incomplete store listing
- Missing content rating
- No privacy policy
- Missing demo account (if login required)

**Solutions:**
- Complete all required fields
- Double-check before submission

### 4. Technical Issues

**Reasons:**
- Targeting old API level
- Security vulnerabilities
- Large APK size
- Missing required permissions

**Solutions:**
- Target latest API level (Android 13+)
- Fix security issues
- Optimize app size
- Declare all permissions in manifest

---

## Pre-launch Report

### What Is It?

After uploading AAB, Google automatically tests your app on real devices:
- Crashes
- ANRs (App Not Responding)
- Security vulnerabilities
- Accessibility issues
- Performance

### How to Access

**Navigate to:** Release > Testing > Pre-launch report

**Review:**
- Crashes found
- Screenshots of app on different devices
- Performance metrics
- Accessibility scan results

**Fix critical issues before publishing**

---

## Publishing Checklist

### Before Submission

- [ ] AAB built and signed with release key
- [ ] Version code incremented
- [ ] Version name set (1.0.0)
- [ ] Store listing complete (name, description, screenshots)
- [ ] Graphics uploaded (icon, feature graphic)
- [ ] Privacy policy URL added
- [ ] Content rating completed
- [ ] Data safety questionnaire completed
- [ ] Target audience selected
- [ ] Countries/regions selected
- [ ] Pricing set (Free)
- [ ] Demo account created and tested
- [ ] App tested on multiple devices
- [ ] No crashes or critical bugs
- [ ] Pre-launch report reviewed
- [ ] All warnings addressed

### After Submission

- [ ] Confirmation email received
- [ ] Monitor review status
- [ ] Respond to any questions within 24 hours
- [ ] Fix issues if rejected
- [ ] Celebrate when approved!

---

## Post-Approval

### App Goes Live

**When approved:**
- App appears in Play Store within hours
- Search for "Town Car" to find
- Direct link: play.google.com/store/apps/details?id=com.towncar.customer

### Monitor

**Play Console Analytics:**
- Installs and uninstalls
- Ratings and reviews
- Crashes and ANRs
- User acquisition

**Respond to Reviews:**
- Reply to user reviews
- Address concerns
- Thank positive reviewers

**Track Metrics:**
- Daily active users
- Retention rates
- Crash-free users
- App size impact

---

## Updating the App

### Create Update Release

1. **Fix bugs or add features**
2. **Increment version:**
   - Version code: 2, 3, 4... (must increase)
   - Version name: 1.0.1, 1.1.0, etc.
3. **Build new AAB:**
   ```bash
   flutter build appbundle --release
   ```
4. **Play Console:** Production > Create new release
5. **Upload new AAB**
6. **Add release notes**
7. **Review and roll out**

**Update review:** Usually faster than initial (1-2 days)

---

## Staged Rollout (Recommended)

### What Is It?

Release updates gradually to a percentage of users:
- 5% → 10% → 20% → 50% → 100%
- Monitor for issues before full release
- Halt rollout if problems detected

### How to Use

**When publishing update:**
1. Production > Create new release
2. Upload AAB
3. Instead of "Roll out to production":
4. Select: **Managed publishing** or **Staged rollout**
5. Choose percentage: Start with 5-10%
6. Monitor crashes and reviews
7. Increase percentage if stable
8. Full rollout when confident

**Benefits:**
- Catch issues before affecting all users
- A/B testing opportunities
- Safer updates

---

## Google Play Policies Compliance

### Key Policies

**1. User Data**
- Disclose data collection
- Provide privacy policy
- Secure data transmission
- Allow data deletion

**2. Intellectual Property**
- No copyright violations
- No trademark infringement
- Original or licensed content

**3. Monetization**
- Clear pricing
- No deceptive practices
- Proper payment methods

**4. Restricted Content**
- No illegal content
- Age-appropriate content
- No hate speech or violence

**5. Permissions**
- Only request necessary permissions
- Explain why permissions are needed
- No abuse of permissions

**6. Mobile Unwanted Software**
- No malware or spyware
- No deceptive behavior
- Clear functionality

**Compliance:** Town Car complies with all policies

---

## Resources

**Official Documentation:**
- Play Console Help: https://support.google.com/googleplay/android-developer
- Developer Policies: https://play.google.com/about/developer-content-policy/
- Developer Program Policies: https://support.google.com/googleplay/android-developer/topic/9858052

**Tools:**
- Google Play Console: https://play.google.com/console
- Android Developer: https://developer.android.com

**Support:**
- Developer Support: https://support.google.com/googleplay/android-developer/
- Community Forums: https://support.google.com/googleplay/android-developer/community

---

**Last Updated:** 2025-10-30
**Version:** 1.0
**Status:** Ready for Submission
