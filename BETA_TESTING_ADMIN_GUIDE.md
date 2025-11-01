# Beta Testing Admin Guide - Town Car Admin App

## Table of Contents
1. [Welcome](#welcome)
2. [Getting Started](#getting-started)
3. [Installation Instructions](#installation-instructions)
4. [Admin App Overview](#admin-app-overview)
5. [Feature Guide](#feature-guide)
6. [Test Scenarios](#test-scenarios)
7. [Critical Workflows](#critical-workflows)
8. [Known Issues](#known-issues)
9. [Bug Reporting](#bug-reporting)
10. [FAQ](#faq)

---

## Welcome

### Thank You, Staff Members!

Thank you for participating in Town Car Admin App beta testing. As staff members and admin users, your feedback is crucial for building a tool that truly serves your needs.

### About This Beta

The Town Car Admin App is designed for:
- Service center managers
- Mechanics and technicians
- Receptionists and front desk staff
- Business owners and administrators

Your daily experience with service management will help us create the most efficient admin tool possible.

### Testing Period

- **Duration**: 2-3 weeks
- **Time Commitment**: 1-2 hours per week
- **Focus**: Real workflow testing during regular operations

---

## Getting Started

### Prerequisites

**Device Requirements**:
- iOS 14+ or Android 11+
- Minimum 200MB storage
- Stable internet connection

**Access Requirements**:
- Admin credentials (provided by your manager)
- Staff ID
- Service center assignment

### Test Environment

**Important Notes**:
- This is a TEST environment
- All data is test/demo data
- No real appointments or customers
- Safe to experiment and make mistakes
- Data will be reset after beta

### Test Credentials

Your manager will provide:
- Email: your.email@towncar.com
- Password: [Temporary password]
- Role: [Manager/Technician/Receptionist/Admin]
- Service Center: [Assigned location]

**First Login**:
- You'll be prompted to change password
- Set up two-factor authentication (recommended)
- Complete profile setup

---

## Installation Instructions

### iOS Installation (TestFlight)

1. **Install TestFlight** from App Store
2. **Open invitation email** from Town Car
3. **Tap "View in TestFlight"** in email
4. **Tap "Accept"** and then "Install"
5. **Launch app** from home screen

### Android Installation (Google Play)

1. **Open invitation email** from Town Car
2. **Tap opt-in link** on your Android device
3. **Tap "Become a tester"**
4. **Tap "Download it on Google Play"**
5. **Install** and launch app

See full installation guide: `TESTFLIGHT_SETUP_GUIDE.md` or `GOOGLE_PLAY_INTERNAL_TESTING_GUIDE.md`

---

## Admin App Overview

### Purpose

The Admin App centralizes all service center operations:
- Dashboard with key metrics
- Appointment management
- Customer database
- Service catalog management
- Staff management
- Inventory tracking
- Reports and analytics
- Real-time updates

### User Roles

**Admin/Owner**:
- Full access to all features
- View all reports and analytics
- Manage staff and permissions
- Configure system settings

**Manager**:
- Manage appointments and customers
- Assign technicians
- View location reports
- Manage inventory
- Update services

**Technician/Mechanic**:
- View assigned jobs
- Update job status
- Record work performed
- Request parts
- Mark jobs complete

**Receptionist**:
- View and schedule appointments
- Check in customers
- Process payments
- Update customer info
- Answer customer inquiries

---

## Feature Guide

### 1. Dashboard

**Purpose**: Quick overview of daily operations

**Key Metrics**:
- Today's appointments
- Revenue (daily, weekly, monthly)
- Active jobs
- Pending appointments
- Staff on duty
- Inventory alerts
- Customer satisfaction score

**Quick Actions**:
- Add appointment
- Check in customer
- View daily schedule
- Access reports

**What to Test**:
- Do all metrics display correctly?
- Are numbers accurate?
- Do quick actions work?
- Is the layout intuitive?
- Does real-time updating work?

---

### 2. Appointment Management

**View Appointments**:
- Calendar view (day/week/month)
- List view
- Filter by status, technician, service type
- Search by customer name, vehicle

**Appointment Details**:
- Customer information
- Vehicle details
- Services requested
- Scheduled time
- Assigned technician
- Status
- Special instructions
- Cost estimate

**Appointment Actions**:
- Check in customer
- Assign/reassign technician
- Update status
- Add notes
- Reschedule
- Cancel
- Generate invoice

**Status Flow**:
1. **Confirmed** → Appointment booked
2. **Checked In** → Customer arrived
3. **In Progress** → Work started
4. **Awaiting Parts** → Waiting for inventory
5. **Completed** → Work done
6. **Picked Up** → Customer collected vehicle
7. **Cancelled** → Appointment cancelled

**What to Test**:
- Can you view all appointments?
- Is the calendar easy to navigate?
- Do filters work correctly?
- Can you update appointment status?
- Do real-time updates appear?

---

### 3. Customer Management

**Customer Database**:
- List of all customers
- Search and filter
- Customer details
- Service history
- Payment history
- Notes and preferences

**Customer Profile**:
- Contact information
- Vehicles owned
- Appointment history
- Total spent
- Outstanding balance
- Communication preferences
- Special notes

**Customer Actions**:
- Add new customer
- Edit customer details
- Add vehicle to customer
- View service history
- Schedule appointment
- Send notification
- View payment history

**What to Test**:
- Can you find customers easily?
- Is search accurate?
- Can you add new customers?
- Can you edit customer info?
- Is service history complete?

---

### 4. Service Catalog Management

**View Services**:
- List of all available services
- Service categories
- Active/inactive services
- Pricing information

**Service Details**:
- Service name
- Description
- Category
- Duration estimate
- Base price
- Parts typically needed
- Required skills

**Service Actions**:
- Add new service
- Edit service details
- Update pricing
- Deactivate service
- Categorize services

**What to Test**:
- Can you view all services?
- Can you add new services?
- Can you edit services?
- Is pricing management clear?
- Can you organize by category?

---

### 5. Staff Management

**Staff Directory**:
- List of all staff members
- Filter by role, shift, location
- Staff availability
- Performance metrics

**Staff Profile**:
- Personal information
- Role and permissions
- Assigned location
- Schedule/shifts
- Skills and certifications
- Jobs completed
- Customer ratings

**Staff Actions**:
- Add new staff member
- Edit staff details
- Assign roles and permissions
- Set schedule
- View performance
- Deactivate staff member

**What to Test**:
- Can you view all staff?
- Can you add new staff?
- Can you set permissions?
- Does scheduling work?
- Are performance metrics accurate?

---

### 6. Inventory Management

**Inventory Overview**:
- Parts inventory
- Stock levels
- Low stock alerts
- Reorder points

**Part Details**:
- Part name and number
- Quantity in stock
- Location/bin
- Cost
- Supplier
- Reorder level
- Last restocked

**Inventory Actions**:
- Add new part
- Update stock levels
- Record part usage
- Mark for reorder
- Receive shipment
- Transfer between locations

**What to Test**:
- Can you view inventory?
- Can you update stock levels?
- Do alerts work?
- Can you track part usage?
- Is the interface intuitive?

---

### 7. Reports & Analytics

**Available Reports**:
- Daily operations summary
- Revenue reports
- Service performance
- Staff productivity
- Customer satisfaction
- Inventory turnover
- Appointment completion rates

**Report Features**:
- Date range selection
- Filter by location, staff, service
- Export to PDF/CSV
- Email reports
- Schedule automatic reports

**Key Metrics**:
- Revenue trends
- Most popular services
- Average job duration
- Customer retention
- Parts usage
- Staff efficiency

**What to Test**:
- Can you generate reports?
- Is data accurate?
- Do exports work?
- Are visualizations clear?
- Can you filter effectively?

---

## Test Scenarios

### Basic Scenarios (Week 1)

#### Scenario 1: Initial Login & Setup
**Objective**: Test login and first-time setup

**Steps**:
1. Launch admin app
2. Enter provided credentials
3. Change temporary password
4. Complete profile setup
5. Set up two-factor auth (if available)

**What to Test**:
- [ ] Does login work?
- [ ] Is password change process clear?
- [ ] Does profile setup work?
- [ ] Is dashboard accessible after setup?

**Report**: Time taken: _____ minutes | Issues: __________

---

#### Scenario 2: Dashboard Overview
**Objective**: Familiarize with dashboard

**Steps**:
1. Review all dashboard metrics
2. Check today's appointments
3. Review quick actions
4. Refresh dashboard
5. Navigate to different sections

**What to Test**:
- [ ] Are all metrics visible?
- [ ] Do numbers seem accurate?
- [ ] Do quick actions work?
- [ ] Does refresh work?
- [ ] Is layout intuitive?

**Report**: Dashboard clarity (1-5): _____ | Issues: __________

---

#### Scenario 3: View Appointments
**Objective**: Test appointment viewing

**Steps**:
1. Navigate to Appointments
2. View today's appointments
3. Switch to calendar view
4. Try week/month view
5. Use search function
6. Apply filters

**What to Test**:
- [ ] Can you see all appointments?
- [ ] Do different views work?
- [ ] Is search accurate?
- [ ] Do filters work correctly?
- [ ] Is information complete?

**Report**: Issues: __________

---

#### Scenario 4: View Customer Details
**Objective**: Test customer management

**Steps**:
1. Navigate to Customers
2. Search for a customer
3. Open customer profile
4. View service history
5. View vehicles
6. Check contact information

**What to Test**:
- [ ] Can you find customers easily?
- [ ] Is profile information complete?
- [ ] Is service history accurate?
- [ ] Are vehicles listed correctly?

**Report**: Issues: __________

---

#### Scenario 5: Browse Services
**Objective**: Test service catalog

**Steps**:
1. Navigate to Services
2. View all services
3. Open service details
4. Check pricing
5. View by category

**What to Test**:
- [ ] Are all services visible?
- [ ] Is information complete?
- [ ] Is pricing clear?
- [ ] Are categories organized well?

**Report**: Issues: __________

---

### Intermediate Scenarios (Week 2)

#### Scenario 6: Update Appointment Status
**Objective**: Test appointment workflow

**Steps**:
1. Select an appointment
2. Change status to "Checked In"
3. Assign technician
4. Add notes
5. Update to "In Progress"
6. Change to "Completed"

**What to Test**:
- [ ] Can you change status easily?
- [ ] Do notifications send to customer?
- [ ] Can you assign technicians?
- [ ] Do notes save properly?
- [ ] Is workflow logical?

**Report**: Issues: __________

---

#### Scenario 7: Add New Customer
**Objective**: Test customer creation

**Steps**:
1. Navigate to Customers
2. Click "Add Customer"
3. Enter all required information
4. Add vehicle to customer
5. Save customer
6. Verify customer appears in database

**What to Test**:
- [ ] Is form easy to fill out?
- [ ] Does validation work?
- [ ] Can you add vehicle during creation?
- [ ] Does customer save correctly?
- [ ] Is customer searchable immediately?

**Report**: Time taken: _____ minutes | Issues: __________

---

#### Scenario 8: Schedule New Appointment
**Objective**: Test appointment creation

**Steps**:
1. Click "New Appointment"
2. Select/add customer
3. Select customer's vehicle
4. Choose service(s)
5. Select date and time
6. Assign technician
7. Add notes
8. Confirm appointment

**What to Test**:
- [ ] Is booking process intuitive?
- [ ] Can you search for customers?
- [ ] Are available slots shown?
- [ ] Can you assign technician during booking?
- [ ] Do price estimates calculate correctly?

**Report**: Issues: __________

---

#### Scenario 9: Modify Service Catalog
**Objective**: Test service management

**Steps**:
1. Navigate to Services
2. Add a new service
3. Edit existing service
4. Update pricing
5. Change service category
6. Deactivate a service

**What to Test**:
- [ ] Can you add services easily?
- [ ] Can you edit services?
- [ ] Does pricing update correctly?
- [ ] Can you organize by category?
- [ ] Does deactivation work?

**Report**: Issues: __________

---

#### Scenario 10: Manage Staff
**Objective**: Test staff management

**Steps**:
1. Navigate to Staff
2. View all staff members
3. Open staff profile
4. Edit staff details
5. Update schedule/shifts
6. View assigned jobs

**What to Test**:
- [ ] Can you view all staff?
- [ ] Is profile information complete?
- [ ] Can you edit details?
- [ ] Does scheduling work?
- [ ] Are assigned jobs visible?

**Report**: Issues: __________

---

### Advanced Scenarios (Week 3)

#### Scenario 11: Complete Job Workflow
**Objective**: Test end-to-end appointment process

**Steps**:
1. Check in customer for appointment
2. Assign technician
3. Technician updates status to "In Progress"
4. Add work performed notes
5. Record parts used
6. Update status to "Completed"
7. Generate invoice
8. Process payment
9. Mark as "Picked Up"

**What to Test**:
- [ ] Does entire workflow work smoothly?
- [ ] Do status updates reflect in real-time?
- [ ] Can technician update from their view?
- [ ] Does invoice generate correctly?
- [ ] Does payment processing work?

**Report**: Time for complete workflow: _____ minutes | Issues: __________

---

#### Scenario 12: Inventory Management
**Objective**: Test inventory features

**Steps**:
1. Navigate to Inventory
2. View current stock
3. Check low stock alerts
4. Update stock level (add/remove parts)
5. Record part usage for job
6. Mark parts for reorder

**What to Test**:
- [ ] Can you view inventory easily?
- [ ] Do low stock alerts work?
- [ ] Can you update quantities?
- [ ] Does usage tracking work?
- [ ] Are reorder functions clear?

**Report**: Issues: __________

---

#### Scenario 13: Generate Reports
**Objective**: Test reporting features

**Steps**:
1. Navigate to Reports
2. Generate daily operations report
3. Generate revenue report for last week
4. Export report to PDF
5. Filter by service type
6. Email report

**What to Test**:
- [ ] Can you generate reports easily?
- [ ] Is data accurate?
- [ ] Do date ranges work?
- [ ] Does export work?
- [ ] Can you filter effectively?
- [ ] Does email function work?

**Report**: Issues: __________

---

#### Scenario 14: Reschedule Appointment
**Objective**: Test rescheduling workflow

**Steps**:
1. Select an upcoming appointment
2. Click "Reschedule"
3. Choose new date/time
4. Verify technician availability
5. Confirm changes
6. Check if customer receives notification

**What to Test**:
- [ ] Is rescheduling intuitive?
- [ ] Are new slots shown clearly?
- [ ] Does availability checking work?
- [ ] Are notifications sent?
- [ ] Does calendar update?

**Report**: Issues: __________

---

#### Scenario 15: Handle Cancellation
**Objective**: Test cancellation process

**Steps**:
1. Select an appointment
2. Click "Cancel"
3. Select cancellation reason
4. Add cancellation notes
5. Confirm cancellation
6. Process refund (if applicable)
7. Verify customer notification

**What to Test**:
- [ ] Is cancellation process clear?
- [ ] Can you document reason?
- [ ] Does refund process work?
- [ ] Are notifications sent?
- [ ] Does appointment update?

**Report**: Issues: __________

---

## Critical Workflows

### Priority Testing Areas

#### 1. Check-In Process (Critical)

**Why Critical**: Most frequent daily operation

**Test**:
1. Customer arrives for appointment
2. Receptionist checks them in
3. Technician is notified
4. Customer waits or drops off

**Expected**:
- Quick check-in (< 30 seconds)
- Immediate technician notification
- Status updates in real-time

---

#### 2. Job Status Updates (Critical)

**Why Critical**: Keeps customers informed

**Test**:
1. Technician starts work
2. Updates status to "In Progress"
3. Customer receives notification
4. Adds updates/notes
5. Marks as complete

**Expected**:
- Real-time updates
- Notifications sent immediately
- Notes saved properly
- Customer sees updates in their app

---

#### 3. Payment Processing (Critical)

**Why Critical**: Financial transactions

**Test**:
1. Job completed
2. Generate invoice
3. Review charges
4. Process payment
5. Generate receipt

**Expected**:
- Accurate invoice
- Successful payment
- Receipt generated
- Records updated

---

#### 4. Emergency Booking (High Priority)

**Why Important**: Need to handle urgent requests

**Test**:
1. Customer needs immediate service
2. Check availability
3. Book same-day appointment
4. Assign available technician
5. Notify all parties

**Expected**:
- Can book same-day
- Availability shown accurately
- Fast booking process

---

#### 5. Multi-Location Management (If Applicable)

**Why Important**: Manage multiple service centers

**Test**:
1. Switch between locations
2. View location-specific data
3. Transfer appointments
4. Compare location performance

**Expected**:
- Easy location switching
- Data separated correctly
- Transfer works smoothly

---

## Known Issues

### Current Bugs

1. **Report Export Delay** (Minor)
   - Large reports may take 30+ seconds to export
   - Workaround: Generate smaller date ranges
   - Fix: In progress

2. **Technician Assignment on Android** (Minor)
   - Dropdown may require two taps
   - Workaround: Tap twice
   - Fix: Next build

3. **Dashboard Refresh** (Minor)
   - Manual refresh sometimes needed
   - Workaround: Pull down to refresh
   - Fix: Investigating

### Beta Limitations

- Test data only
- Limited service centers
- Simulated notifications
- Some reports may show placeholder data

---

## Bug Reporting

### How to Report Bugs

**Method 1: Bug Report Form**
- Visit: [Bug Report Form URL]
- Fill out all required fields
- Include screenshots
- Submit

**Method 2: Email**
- Send to: admin-beta@towncar.com
- Subject: "Admin App Bug - [Description]"
- Include steps to reproduce
- Attach screenshots

### Bug Report Template

```
Bug Title: [Short description]

Severity: [Critical/Major/Minor/Cosmetic]

Your Role: [Manager/Technician/Admin/Receptionist]

Steps to Reproduce:
1. [Step 1]
2. [Step 2]
3. [Step 3]

Expected Behavior: [What should happen]

Actual Behavior: [What actually happens]

Device Information:
- Device: [iPhone 14 Pro / Samsung Galaxy S23]
- OS: [iOS 17.1 / Android 13]
- App Version: [1.0.0 Build 3]

Screenshots: [Attach]

Impact: [How does this affect your work?]

Additional Notes: [Any other info]
```

### Severity Levels

**Critical**: Can't perform job duties
**Major**: Significant workflow disruption
**Minor**: Inconvenience but workaround exists
**Cosmetic**: Visual issue only

---

## Feedback

### What We Want to Know

**Usability**:
- Is the app easy to learn?
- Can you complete tasks quickly?
- Is the interface intuitive?
- What's confusing or unclear?

**Efficiency**:
- Does the app speed up your work?
- What takes too long?
- What's missing that you need?
- What features are unnecessary?

**Workflow**:
- Does the app match your real workflow?
- What steps are awkward?
- What would make it better?
- How does it compare to current system?

### Feedback Channels

**Weekly Survey**:
- Sent every Friday
- 5 minutes to complete
- Rate features, report issues

**Direct Feedback**:
- Email: admin-feedback@towncar.com
- In-app feedback button
- Slack channel (if available)

---

## FAQ

**Q: Can I test during actual work hours?**
A: Yes, but remember this is a test environment. Don't rely on it for real operations yet.

**Q: What if I make a mistake?**
A: It's a test environment - mistakes are expected and encouraged! All data will be reset.

**Q: Can other staff members access my test account?**
A: No, each staff member has their own account and credentials.

**Q: Will my feedback be anonymous?**
A: You can provide anonymous feedback, but including your name helps us follow up with questions.

**Q: How do I report a critical bug that affects operations?**
A: Email admin-beta@towncar.com immediately with "CRITICAL" in the subject line.

**Q: Can I suggest new features?**
A: Absolutely! We welcome all suggestions. Use the feedback form or email.

**Q: What happens after beta testing?**
A: We'll fix issues, implement feedback, and launch the production version with real data.

**Q: Will I receive training on the final version?**
A: Yes, comprehensive training will be provided before production launch.

---

## Support Contacts

**Technical Support**: admin-support@towncar.com
**Bug Reports**: admin-beta@towncar.com
**Feedback**: admin-feedback@towncar.com
**General Questions**: hello@towncar.com

---

## Thank You!

Your expertise and feedback as staff members are invaluable. This app is being built for YOU, and your input will ensure it truly meets your needs.

Thank you for taking the time to test and provide feedback. Together, we're building a tool that will make your work easier and more efficient.

**The Town Car Team**

---

**Document Version**: 1.0
**Last Updated**: October 30, 2025
**App Version**: 1.0.0 Beta (Admin)
**For**: Admin/Staff Beta Testers
