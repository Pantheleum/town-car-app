# iOS App Privacy Details - Town Car Apps

## Overview
This document provides complete privacy information required for App Store Connect's App Privacy section. Apple requires detailed disclosure of data collection practices.

---

## How to Complete App Privacy in App Store Connect

1. Navigate to **App Store Connect** > **My Apps** > **[Your App]**
2. Click **App Privacy** in the left sidebar
3. Click **Get Started** or **Edit**
4. Answer all questions based on this document
5. Save and publish

---

# CUSTOMER APP PRIVACY DETAILS

## Data Collection Overview

### Data Used to Track You
**Answer: NO**

We do **NOT** collect data to track you across apps and websites owned by other companies.

**Explanation:**
- We do not use third-party advertising networks that track users
- We do not sell user data to data brokers
- Analytics are used only for app improvement, not cross-site tracking
- No data shared with data brokers or advertisers

**If you add third-party ad networks in future, answer YES and specify:**
- User ID
- Device ID
- Usage Data
- Location Data (if used for ads)

---

### Data Linked to You

These data types are collected and linked to the user's identity:

#### 1. Contact Info

**Name**
- **Purpose:** Account Creation, Customer Support
- **How it's used:** For user identification, appointment bookings, customer service
- **Can user opt out:** No (required for service)

**Email Address**
- **Purpose:** Account Creation, Customer Support, Marketing
- **How it's used:** Account authentication, booking confirmations, receipts, support communication
- **Can user opt out:** No for account creation; Yes for marketing emails

**Phone Number**
- **Purpose:** Account Creation, Customer Support, Functionality
- **How it's used:** Account verification, appointment reminders, SMS notifications, support contact
- **Can user opt out:** No (required for service)

**Physical Address**
- **Purpose:** Functionality (optional)
- **How it's used:** Service center recommendations, vehicle pickup/delivery (if offered)
- **Can user opt out:** Yes (optional field)

---

#### 2. User Content

**Photos or Videos**
- **Purpose:** Functionality
- **How it's used:** Vehicle photos for identification, damage documentation
- **Can user opt out:** Yes (optional feature)

**Customer Support**
- **Purpose:** Customer Support
- **How it's used:** In-app chat messages, support ticket history
- **Can user opt out:** No (required for support communication)

**Other User Content**
- **Purpose:** Functionality
- **How it's used:** Service notes, special instructions for appointments
- **Can user opt out:** Yes (optional)

---

#### 3. Identifiers

**User ID**
- **Purpose:** Account Management, Analytics
- **How it's used:** Unique identifier for user account, linking user data
- **Can user opt out:** No (essential for app functionality)

**Device ID**
- **Purpose:** Analytics, App Functionality
- **How it's used:** Push notification delivery, app analytics, crash reporting
- **Can user opt out:** Partially (can disable analytics, but needed for notifications)

---

#### 4. Purchases

**Purchase History**
- **Purpose:** App Functionality, Customer Support
- **How it's used:** Service booking history, invoices, receipts, loyalty rewards tracking
- **Can user opt out:** No (essential for service records)

---

#### 5. Location

**Precise Location**
- **Purpose:** App Functionality
- **How it's used:** Finding nearby service centers, getting directions, location-based services
- **Can user opt out:** Yes (permission-based)

**Coarse Location**
- **Purpose:** App Functionality, Analytics
- **How it's used:** General service center recommendations, regional analytics
- **Can user opt out:** Yes (permission-based)

---

#### 6. Usage Data

**Product Interaction**
- **Purpose:** Analytics, App Functionality
- **How it's used:** Understanding feature usage, improving user experience, app optimization
- **Can user opt out:** Partially (some analytics required for functionality)

**Advertising Data**
- **Purpose:** None (if no ads)
- **How it's used:** N/A
- **Can user opt out:** N/A

Note: If you implement advertising, change to YES and specify usage

---

#### 7. Diagnostics

**Crash Data**
- **Purpose:** App Functionality, Analytics
- **How it's used:** Identifying and fixing bugs, improving app stability
- **Can user opt out:** No (automatically collected for app improvement)

**Performance Data**
- **Purpose:** Analytics, App Functionality
- **How it's used:** Optimizing app speed, identifying performance issues
- **Can user opt out:** Partially

**Other Diagnostic Data**
- **Purpose:** App Functionality
- **How it's used:** Technical diagnostics, troubleshooting
- **Can user opt out:** No

---

#### 8. Financial Info

**Payment Info**
- **Purpose:** App Functionality
- **How it's used:** Processing service payments via Stripe (stored by Stripe, not directly by app)
- **Can user opt out:** No (required for payment)

**Credit Info**
- **Purpose:** None
- **How it's used:** N/A (not collected)

**Other Financial Info**
- **Purpose:** App Functionality
- **How it's used:** Transaction history, invoice generation
- **Can user opt out:** No (required for service records)

---

### Data NOT Linked to You

**Answer: None**

We do not collect data that is NOT linked to user identity. All collected data is associated with user accounts for service delivery and support.

---

### Data NOT Collected

The following data types are **NOT** collected:

- Health & Fitness data
- Sensitive Info (racial/ethnic data, sexual orientation, pregnancy info, political opinions, religious beliefs, etc.)
- Contacts (from address book)
- Browsing History
- Search History
- Audio Data (unless implementing voice features)
- Other Sensitive Data

---

## Privacy Practices Summary

### Data Collection Purposes

**Essential for Service Delivery:**
- Name, email, phone (account creation)
- Payment information (transaction processing)
- Appointment details (service booking)
- Vehicle information (service records)
- Location (finding service centers)

**Optional Features:**
- Vehicle photos (documentation)
- Physical address (delivery/pickup)
- Special instructions (service customization)

**Analytics & Improvement:**
- Usage data (feature optimization)
- Crash data (bug fixes)
- Performance data (app optimization)

---

### Data Sharing

**Third Parties We Share Data With:**

1. **Stripe (Payment Processing)**
   - Data shared: Name, email, payment information
   - Purpose: Processing payments
   - Privacy Policy: https://stripe.com/privacy

2. **Firebase (Google)**
   - Data shared: Device ID, analytics data, crash reports
   - Purpose: Authentication, analytics, push notifications, crash reporting
   - Privacy Policy: https://firebase.google.com/support/privacy

3. **Google Maps**
   - Data shared: Location data
   - Purpose: Maps, directions, location services
   - Privacy Policy: https://policies.google.com/privacy

4. **Service Centers (Partners)**
   - Data shared: Name, phone, email, appointment details, vehicle info
   - Purpose: Service delivery
   - Privacy: Bound by partnership agreements

**We do NOT share data with:**
- Advertising networks (unless you add ads)
- Data brokers
- Social media platforms (unless user explicitly shares)
- Unaffiliated third parties

---

### Data Retention

**How long we keep data:**
- **Active accounts:** Indefinitely while account is active
- **Service history:** 7 years (for warranty and tax purposes)
- **Payment records:** 7 years (legal requirement)
- **Deleted accounts:** 30 days grace period, then permanently deleted
- **Analytics data:** Aggregated data retained; individual data deleted after 26 months

---

### Data Security

**Security measures:**
- All data encrypted in transit (HTTPS/TLS)
- Data encrypted at rest in database
- Secure authentication (Firebase Auth)
- Payment data handled by PCI-compliant Stripe
- Regular security audits
- Access controls and permissions
- Secure cloud infrastructure (Google Cloud/Firebase)

---

### User Rights

**Users can:**
- Access their personal data (in app settings)
- Correct inaccurate data (edit profile)
- Delete their account (with all associated data)
- Export their data (service history, receipts)
- Opt out of marketing communications
- Control location permissions
- Contact support for data requests

**How users exercise rights:**
- In-app settings for most actions
- Email privacy@towncar.com for data requests
- Account deletion in app settings or via email

---

## App Store Connect Questionnaire Answers

### Question 1: Does your app collect data?
**Answer: YES**

### Question 2: Do you or your third-party partners collect data from this app to track users across apps or websites owned by other companies?
**Answer: NO**

Explanation: We do not use data for cross-site/cross-app tracking. Analytics are for internal app improvement only.

**If using advertising networks, answer YES**

### Question 3: Which data types are collected from this app?

**Check the following:**
- [x] Contact Info (Name, Email Address, Phone Number, Physical Address)
- [x] User Content (Photos or Videos, Customer Support)
- [x] Identifiers (User ID, Device ID)
- [x] Purchases (Purchase History)
- [x] Location (Precise Location, Coarse Location)
- [x] Usage Data (Product Interaction)
- [x] Diagnostics (Crash Data, Performance Data)
- [x] Financial Info (Payment Info)

**Do NOT check:**
- [ ] Health & Fitness
- [ ] Sensitive Info
- [ ] Contacts
- [ ] Browsing History
- [ ] Search History
- [ ] Audio Data

### Question 4: For each data type, answer:

**For each selected data type above:**

a. **Is this data linked to the user's identity?**
   - Answer: **YES** (for all data types we collect)

b. **Is this data used to track the user?**
   - Answer: **NO** (for all data types)

c. **For what purposes is this data used?**
   - Select appropriate purposes from list:
     - Third-Party Advertising: NO
     - Developer's Advertising or Marketing: YES (for email marketing only)
     - Analytics: YES
     - Product Personalization: YES
     - App Functionality: YES
     - Other Purposes: NO

---

# ADMIN APP PRIVACY DETAILS

Most details are similar to Customer App, with these differences:

## Data Linked to You (Admin App Specific)

### Additional Data Types:

#### Business Information
- **Business Name**
  - Purpose: Account Management
  - How it's used: Service center identification

- **Business Address**
  - Purpose: App Functionality
  - How it's used: Service center location, mapping

- **Tax ID / EIN**
  - Purpose: Legal Compliance (if collecting)
  - How it's used: Business verification, tax reporting

#### Employee Data
- **Staff Names**
  - Purpose: App Functionality
  - How it's used: Staff management, appointment assignments

- **Staff Schedules**
  - Purpose: App Functionality
  - How it's used: Appointment scheduling, resource management

#### Customer Data Access
- **Customer Information**
  - Purpose: App Functionality
  - How it's used: Customer relationship management, service delivery
  - Note: Service centers have access to customer data for their own customers only

---

## Data Sharing (Admin App)

**Additional Third Parties:**
- **Accounting Software** (if integrated): QuickBooks, Xero, etc.
- **Payment Processing**: Stripe (same as customer app)
- **Business Analytics**: For business intelligence

---

## Privacy Differences

**Admin App:**
- Collects business/employee data
- Access to customer information (limited to their own customers)
- May have stricter retention requirements (business records)
- Role-based access controls
- Activity logging for compliance

**Customer App:**
- Personal consumer data only
- Individual user focus
- User-controlled deletion
- Privacy-focused

---

## Compliance Requirements

### Apple's Requirements

**Must provide:**
- [x] Privacy policy URL (accessible without app)
- [x] Complete App Privacy details
- [x] Accurate data collection disclosure
- [x] Third-party data sharing disclosure
- [x] User data deletion method
- [x] Contact information for privacy questions

**App Review will verify:**
- Privacy policy matches App Privacy details
- All data collection is disclosed
- Users can access privacy policy
- Account deletion works
- No hidden data collection

---

## GDPR Compliance (If Operating in EU)

### Requirements:

**Legal Basis for Processing:**
- Consent: Marketing communications
- Contract: Service delivery
- Legitimate Interest: Analytics, fraud prevention

**User Rights:**
- Right to access
- Right to rectification
- Right to erasure ("right to be forgotten")
- Right to data portability
- Right to object
- Right to restrict processing

**Implementation:**
- Cookie consent (if web app)
- Data processing agreements with third parties
- Data protection officer (if required)
- Privacy by design
- Data breach notification procedures

---

## CCPA Compliance (California Privacy)

### Requirements:

**Disclosure:**
- Categories of personal information collected
- Sources of personal information
- Business purposes for collection
- Third parties with whom we share data

**User Rights:**
- Right to know what data is collected
- Right to delete personal information
- Right to opt-out of sale (we don't sell data)
- Right to non-discrimination

**Implementation:**
- "Do Not Sell My Personal Information" link (on website)
- Privacy policy with CCPA-specific section
- Data request process
- Response within 45 days

---

## Children's Privacy (COPPA)

**Town Car Apps:**
- Age rating: 4+ (no objectionable content)
- **Not directed at children under 13**
- Age gate recommended if concerned
- No knowing collection of children's data

**COPPA Requirements (if targeting children):**
- Parental consent for data collection
- Clear privacy policy for parents
- No behavioral advertising to children
- Limited data collection
- Reasonable security

**Recommendation:** Add age verification on signup (must be 18+ to book services)

---

## International Data Transfers

**If operating internationally:**

**Data storage location:**
- Google Cloud / Firebase (US-based)
- May be stored in US data centers
- Subject to US laws

**Compliance mechanisms:**
- Standard Contractual Clauses (SCCs)
- Data Processing Agreements
- Adequate safeguards

**Disclosure:**
- Inform users data may be transferred internationally
- Ensure third parties have adequate protections

---

## Privacy Policy Requirements

### Must Include:

1. **Introduction**
   - Who we are
   - Scope of policy
   - Last updated date

2. **Data We Collect**
   - Complete list (match App Privacy)
   - How it's collected
   - Why it's collected

3. **How We Use Data**
   - Purposes for each data type
   - Legal basis (if GDPR applies)

4. **Data Sharing**
   - Third parties
   - Why we share
   - Links to their privacy policies

5. **Data Retention**
   - How long we keep data
   - Why we keep it
   - When we delete it

6. **Security**
   - Security measures
   - No guarantee of absolute security
   - User responsibilities

7. **User Rights**
   - What rights users have
   - How to exercise rights
   - Response timeframes

8. **Cookies** (if applicable)
   - Types of cookies
   - Purpose
   - How to control

9. **Children's Privacy**
   - Age restrictions
   - No knowing collection from children

10. **Changes to Policy**
    - How we notify users
    - When changes take effect

11. **Contact Information**
    - Email for privacy questions
    - Mailing address
    - Data protection officer (if applicable)

See PRIVACY_POLICY.md for full template.

---

## Terms of Service Requirements

### Must Include:

1. **Acceptance of Terms**
2. **Description of Service**
3. **User Accounts and Registration**
4. **User Responsibilities**
5. **Prohibited Uses**
6. **Payment Terms** (if applicable)
7. **Intellectual Property**
8. **Third-Party Services**
9. **Limitation of Liability**
10. **Indemnification**
11. **Termination**
12. **Dispute Resolution**
13. **Governing Law**
14. **Changes to Terms**
15. **Contact Information**

See TERMS_OF_SERVICE.md for full template.

---

## Testing Your Privacy Implementation

### Before Submission:

- [ ] Privacy policy URL is accessible (no login required)
- [ ] Privacy policy covers all data collection disclosed in App Privacy
- [ ] Users can find privacy policy in app (Settings > Privacy Policy)
- [ ] Users can delete their account
- [ ] Account deletion actually deletes data (test in development)
- [ ] Users can export their data
- [ ] Opt-out options work (marketing emails, notifications)
- [ ] Third-party privacy policies linked
- [ ] Contact email responds to privacy requests
- [ ] All claims in privacy policy are accurate

---

## Common Privacy Rejection Reasons

### Reasons Apps Get Rejected:

1. **Missing Privacy Policy**
   - Fix: Add accessible privacy policy URL

2. **Incomplete Privacy Policy**
   - Fix: Cover all data types collected

3. **Broken Privacy Policy Link**
   - Fix: Ensure URL works and doesn't require login

4. **Privacy Details Don't Match Actual Collection**
   - Fix: Accurately disclose all data collection

5. **No Account Deletion**
   - Fix: Implement account deletion feature

6. **Collecting More Data Than Disclosed**
   - Fix: Update disclosure or remove collection

7. **Sharing Data Without Disclosure**
   - Fix: Disclose all third-party sharing

8. **Privacy Policy Only in App**
   - Fix: Must be accessible via web URL

---

## Privacy Checklist

### Before Submission:

- [ ] Privacy policy written and published
- [ ] Privacy policy URL accessible without app
- [ ] Privacy policy covers all collected data
- [ ] App Privacy details completed in App Store Connect
- [ ] App Privacy matches privacy policy
- [ ] Third-party services disclosed
- [ ] Data retention policy defined
- [ ] User rights clearly explained
- [ ] Account deletion implemented
- [ ] Data export implemented
- [ ] Contact email for privacy requests active
- [ ] Terms of service written and published
- [ ] GDPR compliance (if applicable)
- [ ] CCPA compliance (if applicable)
- [ ] COPPA compliance (not targeting children)
- [ ] Privacy policy linked in app settings
- [ ] All privacy URLs tested and working

---

## Resources

**Apple:**
- App Privacy Guidelines: https://developer.apple.com/app-store/app-privacy-details/
- User Privacy and Data Use: https://developer.apple.com/app-store/user-privacy-and-data-use/

**Regulations:**
- GDPR: https://gdpr.eu/
- CCPA: https://oag.ca.gov/privacy/ccpa
- COPPA: https://www.ftc.gov/enforcement/rules/rulemaking-regulatory-reform-proceedings/childrens-online-privacy-protection-rule

**Privacy Policy Generators:**
- TermsFeed: https://www.termsfeed.com/privacy-policy-generator/
- FreePrivacyPolicy: https://www.freeprivacypolicy.com/
- Note: Customize generated policies for accuracy

---

**Last Updated:** 2025-10-30
**Version:** 1.0
**Status:** Ready for Implementation
