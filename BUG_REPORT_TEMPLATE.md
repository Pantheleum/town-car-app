# Bug Report Template

## Bug ID: [AUTO-GENERATED or MANUAL]
**Date Reported**: [Date]
**Reported By**: [Name]
**Status**: [New / Assigned / In Progress / Fixed / Verified / Closed / Reopened]

---

## Bug Summary
**Title**: [Clear, concise description of the issue]

**Priority**: [ ] Critical (P0) | [ ] High (P1) | [ ] Medium (P2) | [ ] Low (P3)

**Severity**: [ ] Critical | [ ] Major | [ ] Minor | [ ] Trivial

**Category**: [ ] Functional | [ ] UI/UX | [ ] Performance | [ ] Security | [ ] Data | [ ] Other

**Module**: [ ] Authentication | [ ] Appointments | [ ] Payments | [ ] Vehicles | [ ] Services | [ ] Notifications | [ ] User Management | [ ] Admin | [ ] Other: ________

---

## Environment
**Environment**: [ ] Development | [ ] Staging | [ ] Production | [ ] UAT

**Platform**: [ ] Customer App | [ ] Admin App | [ ] Backend API | [ ] All

**Device/OS**:
- [ ] iOS (version: _____)
- [ ] Android (version: _____)
- [ ] Device model: __________

**App Version**: __________

**Backend Version/Commit**: __________

**Browser** (if applicable): __________

---

## Bug Description

### Observed Behavior
*What actually happened? Be specific and detailed.*

[Describe what you observed]

### Expected Behavior
*What should have happened?*

[Describe the expected outcome]

### Impact
*How does this affect users or the system?*

[Describe the impact]

---

## Steps to Reproduce

1. [First step]
2. [Second step]
3. [Third step]
4. [Continue with all steps needed to reproduce the bug]

**Reproducibility**: [ ] Always (100%) | [ ] Frequently (>50%) | [ ] Sometimes (<50%) | [ ] Once

---

## Additional Information

### Prerequisites
*Any specific conditions needed before reproducing (logged in user, specific data, etc.)*

[List prerequisites]

### Test Data Used
*Specific data used during testing*

- User account: __________
- Vehicle: __________
- Service: __________
- Other data: __________

---

## Attachments

### Screenshots
*Attach relevant screenshots*
- [ ] Screenshot 1: [Description]
- [ ] Screenshot 2: [Description]

### Screen Recording
*Link to video if applicable*
- [ ] Video: [Link or attachment]

### Log Files
*Attach relevant logs*
- [ ] Backend logs: [Attachment or snippet]
- [ ] Mobile app logs: [Attachment or snippet]
- [ ] Browser console (if web): [Attachment or snippet]

### Network Logs
*For API-related issues*
- [ ] Request details
- [ ] Response details
- [ ] Status code: __________

---

## Error Messages

### Error Text
```
[Paste exact error message here]
```

### Stack Trace (if available)
```
[Paste stack trace here]
```

---

## Workaround
*Is there a temporary workaround available?*

[ ] Yes | [ ] No

*If yes, describe:*
[Describe workaround]

---

## Root Cause Analysis (To be filled by developer)

### Cause
[Description of what caused the bug]

### Affected Components
- [ ] Component 1
- [ ] Component 2

### Related Code
*File and line number or function name*
```
[Code snippet if relevant]
```

---

## Fix Details (To be filled by developer)

### Solution
[Description of the fix]

### Files Changed
1. [File path 1]
2. [File path 2]

### Commit Hash**: __________

### Pull Request**: #__________

---

## Testing & Verification

### Test Cases
*Which test cases validate this fix?*
- [ ] Test case 1
- [ ] Test case 2

### Verification Steps
1. [Step to verify fix]
2. [Step to verify fix]

### Verified By**: __________

**Verification Date**: __________

**Verification Status**: [ ] Pass | [ ] Fail

---

## Related Issues

### Related Bugs
- Bug #__________
- Bug #__________

### Related Features
- Feature #__________

---

## Notes & Comments

### Developer Notes
[Any notes from the developer]

### QA Notes
[Any notes from QA]

### Additional Comments
[Other relevant information]

---

## Sign-off

**Developer**: ______________ Date: __________

**QA Engineer**: ______________ Date: __________

**Product Owner** (if critical): ______________ Date: __________

---

## Example - Filled Bug Report

---

## Bug ID: BUG-2025-001
**Date Reported**: October 30, 2025
**Reported By**: Jane Doe (QA Engineer)
**Status**: Fixed

---

## Bug Summary
**Title**: Payment fails when appointment includes multiple services

**Priority**: [X] Critical (P0) | [ ] High (P1) | [ ] Medium (P2) | [ ] Low (P3)

**Severity**: [X] Critical

**Category**: [X] Functional

**Module**: [X] Payments

---

## Environment
**Environment**: [X] UAT

**Platform**: [X] Customer App

**Device/OS**:
- [X] iOS (version: 16.5)
- [X] Android (version: 13)

**App Version**: 1.0.0-beta.2

**Backend Version**: v1.0.0 (commit: abc123def)

---

## Bug Description

### Observed Behavior
When a customer tries to pay for an appointment that includes multiple services, the payment fails with error "Amount mismatch". The payment intent is created but the charge fails.

### Expected Behavior
Payment should succeed for appointments with multiple services. The total amount should be the sum of all service prices.

### Impact
Customers cannot pay for appointments with multiple services, blocking a critical revenue path and causing frustration.

---

## Steps to Reproduce

1. Login as customer (test@example.com)
2. Navigate to "Book Appointment"
3. Select vehicle: Toyota Camry (ABC123)
4. Select multiple services: "Oil Change" ($50) + "Tire Rotation" ($30)
5. Select date and time: Tomorrow, 10:00 AM
6. Proceed to payment
7. Observe total amount displayed: $80
8. Enter card details: 4242 4242 4242 4242
9. Tap "Pay Now"
10. Error appears: "Amount mismatch"

**Reproducibility**: [X] Always (100%)

---

## Additional Information

### Prerequisites
- User must have a vehicle added
- Appointment must have 2+ services selected

### Test Data Used
- User: test@example.com
- Vehicle: Toyota Camry (License: ABC123)
- Services: Oil Change ($50.00), Tire Rotation ($30.00)
- Expected total: $80.00

---

## Attachments

### Screenshots
- [X] Screenshot 1: Payment screen showing $80 total
- [X] Screenshot 2: Error message "Amount mismatch"

### Log Files
```
[2025-10-30 10:15:32] ERROR PaymentService: Amount mismatch
Expected: 8000 cents, Received: 5000 cents
AppointmentID: appt-123, PaymentIntentID: pi_xyz
```

### Network Logs
```
POST /api/v1/payments/create-intent
Request: { "appointmentId": "appt-123" }
Response: {
  "paymentIntent": {
    "amount": 5000,  // Only includes first service!
    "currency": "usd",
    "clientSecret": "pi_xyz_secret"
  }
}
```

---

## Root Cause Analysis

### Cause
The payment calculation only includes the first service from the appointment's service array. The reduce function was incorrectly implemented.

### Affected Code
File: `src/services/paymentService.js`
Line: 45

```javascript
// INCORRECT CODE
const amount = appointment.services[0].price * 100;

// SHOULD BE
const amount = appointment.services.reduce((sum, service) => sum + service.price, 0) * 100;
```

---

## Fix Details

### Solution
Updated payment amount calculation to iterate through all services and sum their prices correctly.

### Files Changed
1. `src/services/paymentService.js`
2. `tests/unit/paymentService.test.js` (added test case)

**Commit Hash**: def456abc

**Pull Request**: #157

---

## Testing & Verification

### Verified By**: John Smith (QA)

**Verification Date**: October 30, 2025

**Verification Status**: [X] Pass

### Verification Steps
1. Created appointment with 3 services ($50 + $30 + $25 = $105)
2. Proceeded to payment
3. Verified amount shown: $105.00
4. Completed payment with test card
5. Payment succeeded
6. Receipt shows correct amount and all services

---

**Document End**
