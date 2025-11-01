# Beta Testing User Guide - Town Car Customer App

## Table of Contents
1. [Welcome to Beta Testing](#welcome-to-beta-testing)
2. [Getting Started](#getting-started)
3. [Installation Instructions](#installation-instructions)
4. [App Overview](#app-overview)
5. [Feature Guide](#feature-guide)
6. [Test Scenarios](#test-scenarios)
7. [Known Issues](#known-issues)
8. [How to Report Bugs](#how-to-report-bugs)
9. [How to Provide Feedback](#how-to-provide-feedback)
10. [Troubleshooting](#troubleshooting)
11. [FAQ](#faq)

---

## Welcome to Beta Testing

### Thank You!

Thank you for joining Town Car's beta testing program! As a beta tester, you're playing a crucial role in making Town Car the best car maintenance app possible. Your feedback, bug reports, and suggestions will directly impact the final product.

### What is Beta Testing?

Beta testing is the process of testing an application before its public release. You'll be using a version of the app that is feature-complete but may contain bugs or issues. Your job is to:

- Use the app as you would in real life
- Explore all features thoroughly
- Report any bugs or issues you find
- Provide honest feedback on usability and features
- Complete specific test scenarios
- Share your overall experience

### What to Expect

- **Bugs**: You will likely encounter bugs. That's normal and expected!
- **Updates**: We'll release new builds weekly with fixes and improvements
- **Communication**: You'll receive weekly update emails
- **Support**: We're here to help - reach out anytime
- **Confidentiality**: Please keep app details private until public launch

### Testing Duration

- **Start Date**: [Your start date]
- **End Date**: Approximately 2-4 weeks
- **Time Commitment**: 2-5 hours per week
- **Flexibility**: Test at your own pace

---

## Getting Started

### Prerequisites

**Device Requirements**:
- **iOS**: iPhone running iOS 14.0 or later
- **Android**: Phone/tablet running Android 11.0 or later
- **Storage**: At least 200MB free space
- **Internet**: WiFi or cellular data connection

**Account Requirements**:
- Valid email address
- Phone number (for account verification)
- Payment method (for testing - use test cards provided)

### Important Information

**Test Environment**:
- This is a TEST environment
- No real services will be booked
- Use ONLY test payment methods provided
- Data will be reset after beta testing

**Test Payment Cards**:
```
Card Number: 4242 4242 4242 4242
Expiry: Any future date
CVC: Any 3 digits
ZIP: Any valid ZIP code
```

**Test Credentials** (if needed):
```
Email: demo@towncar.com
Password: TestDemo123!
```

---

## Installation Instructions

### iOS Installation (TestFlight)

#### Step 1: Install TestFlight
1. Open App Store on your iPhone
2. Search for "TestFlight"
3. Install TestFlight app (free)
4. Open TestFlight

#### Step 2: Accept Beta Invitation
1. Check your email for invitation from Town Car
2. Subject: "You're invited to test Town Car"
3. On your iPhone, tap "View in TestFlight" button in email
4. TestFlight app will open automatically

#### Step 3: Accept and Install
1. Tap "Accept" to accept invitation
2. Agree to terms and conditions
3. Tap "Install" next to Town Car app
4. Enter Apple ID password if prompted
5. Wait for installation (may take 2-3 minutes)

#### Step 4: Launch App
1. Tap "Open" in TestFlight, or
2. Find Town Car app on home screen (has orange "Beta" badge)
3. Launch app and begin testing!

**Troubleshooting iOS**:
- If invitation link doesn't work, copy and paste URL into Safari
- Ensure you're signed in with correct Apple ID
- Check iPhone storage space
- Restart iPhone if installation fails

---

### Android Installation (Google Play)

#### Step 1: Accept Beta Invitation
1. Check your email for invitation from Town Car
2. Subject: "You're invited to test Town Car"
3. On your Android device, tap the opt-in link
4. You'll be directed to Google Play Store

#### Step 2: Opt-In to Beta
1. Tap "Become a tester"
2. Confirm "I'm in"
3. Wait for confirmation (a few seconds)

#### Step 3: Install App
1. Tap "Download it on Google Play"
2. Tap "Install"
3. Wait for installation (may take 2-3 minutes)
4. You'll see "Internal test" or "Closed test" badge

#### Step 4: Launch App
1. Tap "Open" in Play Store, or
2. Find Town Car app in app drawer
3. Launch app and begin testing!

**Troubleshooting Android**:
- Ensure you're signed in with the Google account that received invitation
- Check device storage space
- Try logging out and back in to Play Store
- Clear Play Store cache if needed

---

## App Overview

### What is Town Car?

Town Car is a comprehensive car maintenance management app that connects car owners with trusted service centers. It simplifies the entire maintenance process from booking to payment.

### Key Features

**1. Account Management**
- Secure registration and login
- Profile management
- Email verification
- Password reset

**2. Vehicle Management**
- Add multiple vehicles
- Edit vehicle details
- View vehicle service history
- Set maintenance reminders

**3. Service Booking**
- Browse available services
- View service details and pricing
- Select date and time
- Choose service center
- Add special instructions

**4. Appointment Management**
- View upcoming appointments
- Track appointment status
- Receive push notifications
- Reschedule appointments
- Cancel appointments

**5. Payment Processing**
- Secure payment via Stripe
- Save payment methods
- View receipts
- Payment history
- Refund tracking

**6. Notifications**
- Appointment reminders
- Status updates
- Promotional offers
- Service recommendations

**7. Service History**
- Complete maintenance records
- Service details
- Costs and receipts
- Export history

**8. Profile & Settings**
- Edit profile information
- Notification preferences
- Payment methods
- Privacy settings
- Help and support

---

## Feature Guide

### 1. Registration & Login

#### First Time Registration

1. **Launch App**
   - Open Town Car app
   - Tap "Get Started" or "Sign Up"

2. **Enter Information**
   - First Name
   - Last Name
   - Email Address
   - Phone Number
   - Password (min 8 characters)
   - Confirm Password

3. **Verify Email**
   - Check email for verification code
   - Enter 6-digit code
   - Or tap link in email

4. **Complete Profile**
   - Add profile photo (optional)
   - Set location preferences
   - Enable notifications (recommended)

5. **Success!**
   - You're now logged in
   - Start exploring the app

#### Logging In

1. Enter registered email
2. Enter password
3. Tap "Login"
4. Optional: Enable biometric login (Face ID/Fingerprint)

#### Forgot Password

1. Tap "Forgot Password?"
2. Enter registered email
3. Check email for reset link
4. Create new password
5. Login with new password

---

### 2. Adding Your First Vehicle

#### Add Vehicle

1. **Navigate to Vehicles**
   - From home screen, tap "Vehicles" or "Add Vehicle"
   - Or: Menu → My Vehicles → Add Vehicle

2. **Enter Vehicle Details**
   - **Make**: (e.g., Toyota, Honda, Ford)
   - **Model**: (e.g., Camry, Accord, F-150)
   - **Year**: (e.g., 2020)
   - **VIN**: Optional but recommended
   - **License Plate**: Your plate number
   - **Mileage**: Current odometer reading
   - **Color**: Optional

3. **Add Photo** (Optional)
   - Tap "Add Photo"
   - Choose from:
     - Take Photo (camera)
     - Choose from Gallery

4. **Save Vehicle**
   - Tap "Save" or "Add Vehicle"
   - Vehicle added successfully!

#### Managing Multiple Vehicles

- Add up to 10 vehicles
- Set a "Primary Vehicle" (default for bookings)
- Edit vehicle details anytime
- Delete vehicles no longer owned
- Switch between vehicles easily

---

### 3. Browsing Services

#### View All Services

1. **Navigate to Services**
   - Home screen → "Browse Services"
   - Or: Bottom nav → Services icon

2. **Browse by Category**
   - **Maintenance**: Oil change, tire rotation, etc.
   - **Repairs**: Brake service, engine repair, etc.
   - **Inspections**: Safety, emissions
   - **Specialty**: Detailing, custom work

3. **View Service Details**
   - Tap any service card
   - See:
     - Service description
     - Duration estimate
     - Price range
     - What's included
     - Customer ratings

4. **Filter and Search**
   - Use search bar to find specific services
   - Filter by:
     - Price range
     - Duration
     - Rating
     - Service center

---

### 4. Booking an Appointment

#### Complete Booking Flow

**Step 1: Select Service**
1. Browse services
2. Tap on desired service
3. Review details
4. Tap "Book Now"

**Step 2: Choose Vehicle**
1. Select vehicle for service (if multiple)
2. Verify vehicle details
3. Update mileage if needed
4. Tap "Continue"

**Step 3: Select Date & Time**
1. Choose date from calendar
2. View available time slots
3. Select preferred time
4. Alternative times shown if unavailable
5. Tap "Continue"

**Step 4: Choose Service Center**
1. View nearby service centers (map view)
2. See distance, ratings, reviews
3. Select preferred center
4. Tap "Continue"

**Step 5: Add Details**
1. Add special instructions (optional)
2. Add any additional services
3. Choose drop-off or wait option
4. Enter contact preferences

**Step 6: Review & Confirm**
1. Review all booking details:
   - Service selected
   - Vehicle
   - Date and time
   - Service center
   - Estimated cost
2. Review terms and conditions
3. Tap "Confirm Booking"

**Step 7: Payment**
1. Choose payment method:
   - Saved card
   - New card
   - Pay at center (if available)
2. Enter payment details (if new card)
3. Review total amount
4. Tap "Complete Payment"

**Step 8: Confirmation**
1. Booking confirmed!
2. Receive confirmation email
3. Add to calendar (optional)
4. View appointment details

---

### 5. Managing Appointments

#### View Appointments

1. **Navigate to Appointments**
   - Bottom nav → Appointments icon
   - Or: Home screen → "My Appointments"

2. **Appointment Tabs**
   - **Upcoming**: Future appointments
   - **In Progress**: Currently being serviced
   - **Completed**: Past appointments
   - **Cancelled**: Cancelled appointments

3. **Appointment Details**
   - Tap any appointment card
   - View:
     - Service details
     - Vehicle information
     - Date, time, location
     - Status updates
     - Cost breakdown
     - Service center info

#### Track Appointment Status

**Status Flow**:
1. **Confirmed**: Appointment booked
2. **Reminded**: Reminder sent (24 hours before)
3. **Checked In**: Vehicle dropped off
4. **In Progress**: Service started
5. **Completed**: Service finished
6. **Picked Up**: Vehicle picked up

**Real-Time Updates**:
- Push notifications for status changes
- In-app status indicator
- Estimated completion time
- Contact service center directly

#### Reschedule Appointment

1. Open appointment details
2. Tap "Reschedule"
3. Select new date and time
4. Confirm changes
5. Updated confirmation sent

#### Cancel Appointment

1. Open appointment details
2. Tap "Cancel Appointment"
3. Select cancellation reason
4. Confirm cancellation
5. Refund processed (if applicable)

---

### 6. Payment Management

#### Saved Payment Methods

1. **Navigate to Payment Methods**
   - Menu → Settings → Payment Methods
   - Or: Profile → Payment Methods

2. **Add Payment Method**
   - Tap "Add Card"
   - Enter card details:
     - Card number
     - Expiry date
     - CVC
     - ZIP code
   - Save card
   - Optional: Set as default

3. **Manage Cards**
   - View all saved cards
   - Set default payment method
   - Remove old cards
   - Update card details

#### Viewing Receipts

1. **Access Receipts**
   - Appointments → Completed
   - Tap appointment
   - Tap "View Receipt"

2. **Receipt Details**
   - Service performed
   - Labor costs
   - Parts costs
   - Taxes
   - Total amount
   - Payment method
   - Date and time

3. **Receipt Actions**
   - Download PDF
   - Email receipt
   - Print receipt
   - Share receipt

#### Payment History

1. Navigate to Profile → Payment History
2. View all past payments
3. Filter by:
   - Date range
   - Amount
   - Service center
4. Export to CSV

---

### 7. Push Notifications

#### Notification Types

**Appointment Reminders**:
- 24 hours before appointment
- 2 hours before appointment
- When appointment starts

**Status Updates**:
- Check-in confirmation
- Service started
- Service completed
- Ready for pickup

**Promotional**:
- Special offers
- Seasonal maintenance reminders
- New service centers
- Referral bonuses

#### Managing Notifications

1. **Navigate to Settings**
   - Menu → Settings → Notifications

2. **Customize Preferences**
   - Enable/disable by type
   - Set quiet hours
   - Choose notification sound
   - Vibration settings

3. **Test Notifications**
   - Tap "Send Test Notification"
   - Verify you receive it

---

### 8. Service History

#### Viewing History

1. **Navigate to History**
   - Menu → Service History
   - Or: Vehicle → View History

2. **History View**
   - Chronological list
   - Service type icons
   - Date performed
   - Service center
   - Cost
   - Mileage at service

3. **Filter and Sort**
   - By vehicle
   - By date range
   - By service type
   - By service center

#### Service Details

1. Tap any history item
2. View complete details:
   - Service performed
   - Parts replaced
   - Labor time
   - Technician notes
   - Before/after photos
   - Recommendations

#### Export History

1. Navigate to Service History
2. Tap "Export" icon
3. Choose format:
   - PDF report
   - CSV file
   - Email summary
4. Share or save

---

### 9. Profile Management

#### Edit Profile

1. **Navigate to Profile**
   - Menu → Profile
   - Or: Tab bar → Profile icon

2. **Editable Fields**
   - Profile photo
   - First name
   - Last name
   - Email address
   - Phone number
   - Address
   - Emergency contact

3. **Save Changes**
   - Tap "Save"
   - Confirm with password if needed

#### Account Settings

**Privacy Settings**:
- Location services
- Data sharing preferences
- Marketing communications
- Account visibility

**Security Settings**:
- Change password
- Enable two-factor authentication
- Biometric login (Face ID/Touch ID)
- Active sessions
- Login history

**Preferences**:
- Default vehicle
- Preferred service centers
- Notification settings
- Language preference
- Units (miles/km)

---

## Test Scenarios

Complete these scenarios during your testing period. Check off each one as you complete it and provide feedback.

### Basic Scenarios (Week 1)

#### Scenario 1: Account Creation
**Objective**: Test registration process

**Steps**:
1. Open Town Car app
2. Tap "Sign Up"
3. Enter all required information
4. Verify email address
5. Complete profile setup

**What to Test**:
- [ ] Can you successfully create an account?
- [ ] Is email verification prompt clear?
- [ ] Does email verification work?
- [ ] Are error messages helpful?
- [ ] Is the process intuitive?

**Report**:
- Time taken: _____ minutes
- Difficulty (1-5): _____
- Issues found: _____________
- Suggestions: _____________

---

#### Scenario 2: Add Vehicle
**Objective**: Test vehicle management

**Steps**:
1. Navigate to vehicle section
2. Tap "Add Vehicle"
3. Enter all vehicle details
4. Add a photo
5. Save vehicle

**What to Test**:
- [ ] Is the form easy to understand?
- [ ] Do all fields work correctly?
- [ ] Does photo upload work?
- [ ] Can you edit vehicle after saving?
- [ ] Can you delete vehicle?

**Report**:
- Issues found: _____________
- Suggestions: _____________

---

#### Scenario 3: Browse Services
**Objective**: Test service catalog

**Steps**:
1. Navigate to Services section
2. Browse different categories
3. View service details
4. Use search function
5. Try filtering options

**What to Test**:
- [ ] Are services easy to find?
- [ ] Are descriptions clear?
- [ ] Are prices transparent?
- [ ] Does search work well?
- [ ] Are filters useful?

**Report**:
- Services browsed: _____
- Issues found: _____________
- Suggestions: _____________

---

#### Scenario 4: Simple Service Booking
**Objective**: Test basic booking flow

**Steps**:
1. Select "Oil Change" service
2. Choose your vehicle
3. Select next available date
4. Choose any service center
5. Complete booking (no payment yet)

**What to Test**:
- [ ] Is booking flow logical?
- [ ] Are steps clearly indicated?
- [ ] Can you go back and change selections?
- [ ] Are available slots clear?
- [ ] Is confirmation clear?

**Report**:
- Time to complete: _____ minutes
- Difficulty (1-5): _____
- Issues found: _____________

---

#### Scenario 5: View Appointment
**Objective**: Test appointment management

**Steps**:
1. Navigate to Appointments
2. View your upcoming appointment
3. Check appointment details
4. Explore appointment options

**What to Test**:
- [ ] Is appointment information clear?
- [ ] Can you find your appointment easily?
- [ ] Are details complete?
- [ ] Are action buttons clear?

**Report**:
- Issues found: _____________

---

### Intermediate Scenarios (Week 2)

#### Scenario 6: Complete Booking with Payment
**Objective**: Test full booking and payment flow

**Steps**:
1. Browse and select "Brake Service"
2. Go through complete booking flow
3. Add payment method (use test card)
4. Complete payment
5. Verify confirmation

**Test Payment Card**:
```
Card: 4242 4242 4242 4242
Expiry: 12/26
CVC: 123
ZIP: 12345
```

**What to Test**:
- [ ] Does payment form look secure?
- [ ] Are fields validated properly?
- [ ] Does payment process successfully?
- [ ] Is confirmation clear?
- [ ] Do you receive confirmation email?
- [ ] Is receipt accessible?

**Report**:
- Payment successful: Yes / No
- Issues found: _____________
- Security concerns: _____________

---

#### Scenario 7: Reschedule Appointment
**Objective**: Test rescheduling functionality

**Steps**:
1. Go to Appointments
2. Select an upcoming appointment
3. Tap "Reschedule"
4. Choose new date and time
5. Confirm change

**What to Test**:
- [ ] Is rescheduling option easy to find?
- [ ] Are new time slots clearly shown?
- [ ] Does rescheduling work properly?
- [ ] Do you receive updated confirmation?
- [ ] Is original appointment updated?

**Report**:
- Issues found: _____________

---

#### Scenario 8: Cancel Appointment
**Objective**: Test cancellation process

**Steps**:
1. Select a test appointment
2. Tap "Cancel"
3. Select cancellation reason
4. Confirm cancellation
5. Verify refund status

**What to Test**:
- [ ] Is cancellation process clear?
- [ ] Are refund terms explained?
- [ ] Does cancellation work?
- [ ] Is confirmation sent?
- [ ] Is refund processed correctly?

**Report**:
- Issues found: _____________

---

#### Scenario 9: Add Multiple Vehicles
**Objective**: Test multi-vehicle management

**Steps**:
1. Add a second vehicle
2. Add a third vehicle
3. Set one as primary
4. Edit vehicle details
5. Delete a vehicle

**What to Test**:
- [ ] Can you add multiple vehicles easily?
- [ ] Is vehicle switching intuitive?
- [ ] Does primary vehicle setting work?
- [ ] Can you edit any vehicle?
- [ ] Does deletion work properly?

**Report**:
- Number of vehicles added: _____
- Issues found: _____________

---

#### Scenario 10: Explore Service History
**Objective**: Test history tracking

**Steps**:
1. Navigate to Service History
2. View past services (if any)
3. View service details
4. Try filtering options
5. Export history

**What to Test**:
- [ ] Is history easy to access?
- [ ] Is information complete?
- [ ] Are filters useful?
- [ ] Does export work?
- [ ] Is layout clear?

**Report**:
- Issues found: _____________

---

### Advanced Scenarios (Week 3)

#### Scenario 11: Multi-Vehicle Booking
**Objective**: Test booking for different vehicles

**Steps**:
1. Book service for Vehicle 1
2. Book different service for Vehicle 2
3. Book service for Vehicle 3
4. View all appointments
5. Manage each differently

**What to Test**:
- [ ] Can you book for multiple vehicles?
- [ ] Are vehicles clearly identified in appointments?
- [ ] Can you manage appointments separately?
- [ ] Does vehicle selection work correctly?

**Report**:
- Issues found: _____________

---

#### Scenario 12: Same-Day Booking
**Objective**: Test urgent booking functionality

**Steps**:
1. Try to book service for today
2. Check available time slots
3. Complete booking
4. Note response time

**What to Test**:
- [ ] Are same-day slots available?
- [ ] Is urgency indicated?
- [ ] Does booking work properly?
- [ ] Are confirmations immediate?

**Report**:
- Same-day available: Yes / No
- Issues found: _____________

---

#### Scenario 13: Notification Testing
**Objective**: Test push notifications

**Steps**:
1. Enable all notification types
2. Book an appointment
3. Wait for confirmation notification
4. Test notification actions
5. Check notification history

**What to Test**:
- [ ] Do notifications arrive?
- [ ] Are they timely?
- [ ] Is content clear?
- [ ] Do notification actions work?
- [ ] Can you manage notification settings?

**Report**:
- Notifications received: _____
- Issues found: _____________

---

#### Scenario 14: Profile Customization
**Objective**: Test profile features

**Steps**:
1. Update profile photo
2. Edit contact information
3. Add emergency contact
4. Update address
5. Change password
6. Enable biometric login

**What to Test**:
- [ ] Does photo upload work?
- [ ] Are edits saved properly?
- [ ] Does password change work?
- [ ] Does biometric login work?
- [ ] Are changes reflected immediately?

**Report**:
- Issues found: _____________

---

#### Scenario 15: Payment Method Management
**Objective**: Test payment features

**Steps**:
1. Add multiple payment methods
2. Set default payment method
3. Edit card details
4. Remove old card
5. Use different card for booking

**What to Test**:
- [ ] Can you add multiple cards?
- [ ] Does default setting work?
- [ ] Can you remove cards?
- [ ] Are saved cards secure?
- [ ] Does payment selection work at checkout?

**Report**:
- Cards added: _____
- Issues found: _____________

---

### Edge Case Scenarios (Week 4)

#### Scenario 16: Poor Network Conditions
**Objective**: Test app behavior with poor connectivity

**Steps**:
1. Enable airplane mode
2. Try to perform actions
3. Note error messages
4. Disable airplane mode
5. Check if actions sync

**What to Test**:
- [ ] Are offline errors clear?
- [ ] Does app handle reconnection?
- [ ] Is data synced properly?
- [ ] Are cached data shown?

**Report**:
- Offline handling: Good / Needs Improvement
- Issues found: _____________

---

#### Scenario 17: Form Validation
**Objective**: Test input validation

**Steps**:
1. Try invalid email formats
2. Try weak passwords
3. Leave required fields empty
4. Enter invalid phone numbers
5. Try special characters in name fields

**What to Test**:
- [ ] Are errors caught before submission?
- [ ] Are error messages helpful?
- [ ] Is validation consistent?
- [ ] Can you submit invalid data?

**Report**:
- Validation quality: _____/5
- Issues found: _____________

---

#### Scenario 18: Booking Conflicts
**Objective**: Test conflict handling

**Steps**:
1. Try booking same time slot for two vehicles
2. Try booking immediately after another appointment
3. Try booking during closed hours

**What to Test**:
- [ ] Are conflicts prevented?
- [ ] Are error messages clear?
- [ ] Are alternative suggestions provided?

**Report**:
- Issues found: _____________

---

#### Scenario 19: Account Recovery
**Objective**: Test password reset and account recovery

**Steps**:
1. Log out
2. Use "Forgot Password"
3. Reset password via email
4. Log in with new password
5. Test account lockout (multiple failed logins)

**What to Test**:
- [ ] Does password reset work?
- [ ] Is reset email received?
- [ ] Is new password accepted?
- [ ] Is account lockout working?

**Report**:
- Issues found: _____________

---

#### Scenario 20: App Performance
**Objective**: Test overall app performance

**Steps**:
1. Navigate through all screens quickly
2. Load large lists (appointments, services)
3. Upload large photos
4. Use app for extended period
5. Monitor battery usage

**What to Test**:
- [ ] Is navigation smooth?
- [ ] Do lists load quickly?
- [ ] Are images optimized?
- [ ] Does app drain battery excessively?
- [ ] Does app crash or freeze?

**Report**:
- Performance rating: _____/5
- Battery impact: High / Medium / Low
- Issues found: _____________

---

### Bonus Scenarios

#### Scenario 21: Referral Program (if available)
**Steps**:
1. Find referral option
2. Share referral code
3. Check referral tracking

---

#### Scenario 22: Help & Support
**Steps**:
1. Navigate to Help section
2. Browse FAQs
3. Try search function
4. Test contact support

---

#### Scenario 23: Promotional Codes (if available)
**Steps**:
1. Find promo code entry
2. Try valid code
3. Try invalid code
4. Verify discount applied

---

#### Scenario 24: Appointment Reminders
**Steps**:
1. Book appointment
2. Wait for 24-hour reminder
3. Wait for 2-hour reminder
4. Verify reminder accuracy

---

#### Scenario 25: Dark Mode (if available)
**Steps**:
1. Enable dark mode
2. Browse all screens
3. Check readability
4. Verify consistency

---

## Known Issues

### Current Known Bugs

We're aware of these issues and working on fixes:

1. **Notification Delay** (Minor)
   - Notifications may arrive 1-2 minutes late
   - Workaround: None needed
   - Fix: In progress

2. **Photo Upload on Slow Networks** (Minor)
   - Large photos may timeout on slow connections
   - Workaround: Use WiFi for uploads
   - Fix: Scheduled for next build

3. **Date Picker on Android 11** (Minor)
   - Calendar view may appear cut off
   - Workaround: Rotate device
   - Fix: Next build

### Limitations in Beta

These are intentional limitations that will be addressed before launch:

1. **Test Environment Only**
   - All bookings are simulated
   - No actual services will be performed
   - Payments use Stripe test mode

2. **Limited Service Centers**
   - Only demo service centers available
   - Locations may not match your area
   - Full rollout at launch

3. **Simulated Notifications**
   - Appointment status updates are automated
   - May not reflect real timing

4. **Data Reset**
   - All test data will be deleted after beta
   - Export any data you want to keep

---

## How to Report Bugs

### What is a Bug?

A bug is any unexpected behavior, crash, error, or issue that prevents you from using the app normally.

**Examples**:
- App crashes when you tap a button
- Payment doesn't process
- Images don't load
- Data doesn't save
- Error messages appear
- Features don't work as expected

### Before Reporting

1. **Try to Reproduce**
   - Can you make it happen again?
   - Does it happen every time or randomly?

2. **Check Known Issues**
   - Is it already listed in Known Issues section?

3. **Take Screenshots**
   - Capture the bug in action
   - Include error messages

### How to Report

#### Method 1: Bug Report Form (Preferred)

1. **Access Form**
   - Visit: [Bug Report Form URL]
   - Or scan QR code in welcome email

2. **Fill Out Form**
   - **Bug Title**: Short description (e.g., "App crashes when uploading photo")
   - **Severity**:
     - Critical: App crashes, data loss
     - Major: Feature doesn't work
     - Minor: Small issue, workaround available
     - Cosmetic: Visual issue only
   - **Steps to Reproduce**:
     1. List exact steps
     2. Number each step
     3. Be specific
   - **Expected Behavior**: What should happen
   - **Actual Behavior**: What actually happens
   - **Device Info**:
     - Device model
     - OS version
     - App version
   - **Screenshots**: Upload any relevant images
   - **Additional Notes**: Any other relevant information

3. **Submit**
   - Click "Submit Bug Report"
   - You'll receive confirmation email
   - We'll follow up if we need more info

---

#### Method 2: Email

**Send to**: beta@towncar.com
**Subject**: Bug Report - [Short Description]

**Template**:
```
Bug Title: [Short description]

Severity: [Critical/Major/Minor/Cosmetic]

Steps to Reproduce:
1. [Step 1]
2. [Step 2]
3. [Step 3]

Expected Behavior:
[What should happen]

Actual Behavior:
[What actually happens]

Device Information:
- Device: [e.g., iPhone 14 Pro]
- OS Version: [e.g., iOS 17.1]
- App Version: [e.g., 1.0.0 Build 5]

Screenshots:
[Attach screenshots]

Additional Notes:
[Any other information]
```

---

#### Method 3: TestFlight/Play Store Feedback

**iOS (TestFlight)**:
1. Take screenshot in app
2. TestFlight captures it
3. Add comments
4. Submit feedback

**Android (Play Store)**:
1. Open Play Store
2. Find Town Car app
3. Tap "Send feedback"
4. Describe issue
5. Submit

---

### Bug Severity Levels

**Critical**:
- App crashes immediately
- Data loss occurs
- Security vulnerability
- Payment processing fails
- Cannot login
- **Response Time**: Within 24 hours

**Major**:
- Feature completely broken
- Blocks important workflow
- Frequent errors
- Cannot complete key tasks
- **Response Time**: 2-3 days

**Minor**:
- Feature partially works
- Workaround available
- Rare occurrence
- Inconvenience but not blocking
- **Response Time**: 1 week

**Cosmetic**:
- Visual issues only
- Typos, alignment issues
- Color inconsistencies
- Doesn't affect functionality
- **Response Time**: Next build cycle

---

### Good Bug Report Example

**Title**: App crashes when uploading vehicle photo on iOS

**Severity**: Major

**Steps to Reproduce**:
1. Open Town Car app
2. Navigate to Vehicles
3. Tap "Add Vehicle"
4. Fill in vehicle details
5. Tap "Add Photo"
6. Select "Take Photo"
7. Take photo with camera
8. Tap "Use Photo"
9. App crashes immediately

**Expected Behavior**:
Photo should be added to vehicle profile and form should remain open.

**Actual Behavior**:
App crashes completely and returns to home screen. When app is reopened, vehicle is not saved.

**Device Information**:
- Device: iPhone 14 Pro
- OS Version: iOS 17.1.1
- App Version: 1.0.0 Build 5

**Screenshots**:
[Attached: vehicle_form_before_crash.png]

**Additional Notes**:
- Happens every time with camera photos
- Choosing from gallery works fine
- Tested with both front and rear cameras
- Happens regardless of photo size

**Frequency**: 100% reproducible

---

## How to Provide Feedback

### Types of Feedback

**Bug Reports**: Use bug report process above

**Feature Feedback**: Suggestions, usability comments, improvements

**General Feedback**: Overall experience, likes/dislikes, general comments

---

### Feature Feedback Form

1. **Access Form**
   - Visit: [Feature Feedback Form URL]
   - Or: In-app → Menu → Send Feedback

2. **Fill Out Form**
   - **Feature/Screen**: What are you commenting on?
   - **Feedback Type**:
     - Suggestion for improvement
     - Usability issue
     - Confusing feature
     - Love this feature!
     - Missing feature
   - **Description**: Detailed feedback
   - **Impact**: How important is this to you?
     - High: Would stop using app
     - Medium: Significant improvement
     - Low: Nice to have
   - **Suggestions**: Your ideas for improvement

---

### Weekly Feedback Survey

Every Friday, you'll receive a short survey:

**Questions** (5 minutes):
1. How many times did you use the app this week?
2. What features did you test?
3. Overall experience rating (1-5)
4. Most positive experience this week?
5. Biggest pain point this week?
6. Any bugs encountered?
7. Suggestions for improvement?
8. Likelihood to recommend (1-10)?

---

### Feedback Best Practices

**Be Specific**:
- Instead of: "Booking is confusing"
- Say: "The date picker on Step 3 of booking isn't intuitive. I expected to select a date from a calendar, but had to scroll through a list."

**Be Honest**:
- We want your real opinions
- Negative feedback is valuable
- Don't worry about hurting feelings

**Be Constructive**:
- Explain why something doesn't work
- Suggest improvements when possible
- Compare to apps you like

**Context Matters**:
- Explain your use case
- Share your expectations
- Describe your experience level

**Balance Feedback**:
- Share both positives and negatives
- Highlight what works well
- Explain what needs improvement

---

## Troubleshooting

### Common Issues and Solutions

#### Issue: App Won't Install

**iOS**:
- Ensure TestFlight is installed
- Check Apple ID is correct
- Free up storage space (need 200MB+)
- Restart iPhone
- Re-click invitation link

**Android**:
- Verify Google account is correct
- Check storage space (need 200MB+)
- Clear Play Store cache
- Restart device
- Re-opt-in to beta

---

#### Issue: Can't Login

**Solutions**:
- Verify email is correct
- Check password (case-sensitive)
- Try "Forgot Password"
- Check email for verification link
- Contact support if account locked

---

#### Issue: Email Verification Not Received

**Solutions**:
- Check spam/junk folder
- Wait 5 minutes and check again
- Verify email address is correct
- Request new verification email
- Try different email address

---

#### Issue: Payment Won't Process

**Remember**: Use test card only!

**Test Card**: 4242 4242 4242 4242

**Solutions**:
- Verify you're using test card
- Check expiry date is in future
- Ensure ZIP code is 5 digits
- Try different test card
- Report if real card is attempted

---

#### Issue: Photos Won't Upload

**Solutions**:
- Check internet connection
- Try WiFi instead of cellular
- Reduce photo size
- Clear app cache
- Try choosing from gallery instead of camera

---

#### Issue: Notifications Not Received

**iOS Solutions**:
1. Settings → Notifications → Town Car
2. Enable "Allow Notifications"
3. Enable all alert styles
4. Check Do Not Disturb mode

**Android Solutions**:
1. Settings → Apps → Town Car → Notifications
2. Enable all notification categories
3. Check Do Not Disturb mode
4. Check battery saver settings

---

#### Issue: App is Slow/Laggy

**Solutions**:
- Close other apps
- Restart device
- Check internet speed
- Clear app cache
- Reinstall app
- Report performance issue

---

#### Issue: App Crashes

**Solutions**:
- Update to latest build
- Restart device
- Reinstall app
- Clear app data
- Report crash with details

---

#### Issue: Can't Find a Feature

**Common Locations**:
- Vehicles: Bottom nav → Vehicles icon
- Services: Bottom nav → Services icon
- Appointments: Bottom nav → Appointments icon
- Profile: Bottom nav → Profile icon
- Settings: Profile → Settings icon (top right)
- Payment Methods: Profile → Payment Methods
- Service History: Profile → Service History
- Help: Profile → Help & Support

---

## FAQ

### General Questions

**Q: Is this the real app?**
A: Yes, this is the real Town Car app in beta. However, it's connected to a test environment, so no real services will be booked.

**Q: Will my test data be saved?**
A: No, all test data will be deleted after beta testing ends. Export anything you want to keep.

**Q: Can I use my real credit card?**
A: No! Only use the test credit card provided. Real cards won't work in test mode.

**Q: How long is the beta test?**
A: Approximately 2-4 weeks, depending on feedback and testing progress.

**Q: Can I share the app with friends?**
A: Please don't share the app installation. However, you can tell people about Town Car! Just keep specific details confidential until launch.

**Q: What if I find a serious bug?**
A: Report it immediately via our bug report form or email beta@towncar.com with "URGENT" in the subject.

---

### Technical Questions

**Q: What iOS version do I need?**
A: iOS 14.0 or later. Best experience on iOS 15+.

**Q: What Android version do I need?**
A: Android 11.0 or later.

**Q: How much storage does the app need?**
A: Approximately 150-200MB.

**Q: Does the app work offline?**
A: Limited functionality. You can view previously loaded data, but most features require internet connection.

**Q: Will the app drain my battery?**
A: The app is optimized for battery efficiency. If you notice excessive drain, please report it.

**Q: Can I use the app on a tablet?**
A: Yes, the app works on tablets, though it's optimized for phones.

---

### Testing Questions

**Q: How many hours should I test per week?**
A: We recommend 2-5 hours per week, but test at your own pace.

**Q: Do I need to complete all scenarios?**
A: We encourage completing as many as possible, but it's not mandatory. Complete at least 10 scenarios.

**Q: What if I can't replicate a bug?**
A: Note that in your bug report. Intermittent bugs are still valuable to know about.

**Q: Can I test on multiple devices?**
A: Yes! Testing on multiple devices is very helpful. Use the same account.

**Q: What if I find a security issue?**
A: Email immediately to security@towncar.com with details. Don't post publicly.

---

### Feedback Questions

**Q: How often should I provide feedback?**
A: Complete the weekly survey and report bugs as you find them. Additional feedback is always welcome.

**Q: Will my suggestions be implemented?**
A: We review all suggestions, but can't guarantee implementation. We'll prioritize based on impact and feasibility.

**Q: Can I remain anonymous?**
A: Bug reports and feedback can be anonymous, but we may not be able to follow up with questions.

**Q: How quickly will you respond to my feedback?**
A: Critical bugs within 24 hours, other feedback within 3-5 days.

---

### Rewards Questions

**Q: What incentives do I get?**
A: Early access, impact on product, entry into gift card drawing, beta tester badge, launch discount.

**Q: When is the gift card drawing?**
A: At the end of beta testing, approximately 4 weeks from start.

**Q: How do I qualify for rewards?**
A: Be an active tester, complete scenarios, provide feedback, respond to surveys.

**Q: Can I get a recommendation or testimonial?**
A: Yes! If you're a valuable tester, we're happy to provide LinkedIn recommendation or testimonial.

---

## Support Contacts

### Getting Help

**Beta Support Email**: beta-support@towncar.com
- Response time: Within 24 hours
- For: Technical issues, questions, help with testing

**Bug Reports**: beta@towncar.com
- Response time: Critical 24hrs, others 2-3 days
- For: Bug reports only

**General Inquiries**: hello@towncar.com
- Response time: 2-3 business days
- For: General questions about Town Car

---

### Beta Testing Resources

- **Beta Portal**: [URL]
- **Bug Report Form**: [URL]
- **Feedback Form**: [URL]
- **Test Scenarios Checklist**: [URL]
- **Community Forum**: [URL] (if available)
- **Slack Channel**: [Invite URL] (if available)

---

## Thank You!

Thank you for being part of Town Car's beta testing program. Your participation is invaluable, and we truly appreciate your time and effort.

Together, we're building something amazing. Your feedback will directly shape the final product and help us create the best car maintenance app possible.

Happy testing!

**The Town Car Team**

---

**Document Version**: 1.0
**Last Updated**: October 30, 2025
**App Version**: 1.0.0 Beta
**For Beta Testers**: Customer App

**Questions?** Contact beta-support@towncar.com
