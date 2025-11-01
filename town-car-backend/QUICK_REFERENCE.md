# Notifications & User Management - Quick Reference

## Quick Start

### 1. Ensure Server is Running
```bash
npm run dev
```

### 2. API Base URL
```
http://localhost:3000/api
```

### 3. Authentication Header
```
Authorization: Bearer YOUR_JWT_TOKEN
```

---

## Notifications - Quick Commands

### Customer Operations

**Get My Notifications**
```bash
GET /notifications/my-notifications?page=1&limit=20
```

**Get Unread Count**
```bash
GET /notifications/unread-count
# Returns: { count: 5 }
```

**Mark as Read**
```bash
PUT /notifications/{notification-id}/read
```

**Mark All as Read**
```bash
PUT /notifications/mark-all-read
```

**Delete Notification**
```bash
DELETE /notifications/{notification-id}
```

### Admin Operations

**View All Notifications**
```bash
GET /notifications?status=SENT&type=APPOINTMENT_CONFIRMED
```

**Send to Single User**
```bash
POST /notifications/send
Body: {
  "userId": "uuid",
  "title": "Title",
  "message": "Message",
  "channels": ["PUSH", "SMS"]
}
```

**Send Bulk**
```bash
POST /notifications/send-bulk
Body: {
  "userIds": ["uuid1", "uuid2"],
  "title": "Bulk Title",
  "message": "Bulk Message",
  "channels": ["PUSH"]
}
```

**Send Appointment Notification**
```bash
POST /notifications/appointment/{appointment-id}
Body: {
  "type": "confirmation" | "reminder" | "status_update" | "completion"
}
```

**Send Payment Notification**
```bash
POST /notifications/payment/{payment-id}
Body: {
  "type": "confirmation" | "receipt" | "refund"
}
```

---

## User Management - Quick Commands

### Customer Operations

**Get Profile**
```bash
GET /users/profile
```

**Update Profile**
```bash
PUT /users/profile
Body: {
  "firstName": "John",
  "lastName": "Doe",
  "phone": "+12345678900",
  "email": "john@example.com"
}
```

**Upload Profile Image**
```bash
POST /users/profile/image
Form-data: image=@photo.jpg
Max size: 5MB
Formats: jpeg, jpg, png, gif, webp
```

### Admin Operations

**Get All Users**
```bash
GET /users?page=1&limit=50&role=CUSTOMER&isActive=true&search=john
```

**Get User Statistics**
```bash
GET /users/stats
```

**Get User by ID**
```bash
GET /users/{user-id}
```

**Update User Status**
```bash
PUT /users/{user-id}/status
Body: {
  "status": "ACTIVE" | "INACTIVE" | "SUSPENDED",
  "reason": "Optional reason"
}
```

**Delete User** (Soft Delete)
```bash
DELETE /users/{user-id}
```

---

## Notification Types

```
APPOINTMENT_REMINDER
APPOINTMENT_CONFIRMED
APPOINTMENT_CANCELLED
SERVICE_COMPLETED
PAYMENT_RECEIVED
LOYALTY_POINTS_EARNED
MAINTENANCE_DUE
PROMOTION
GENERAL
```

## Notification Channels

```
PUSH    - Firebase Cloud Messaging
SMS     - Twilio
EMAIL   - SendGrid
```

## User Roles

```
CUSTOMER  - Regular users
STAFF     - Service staff
MANAGER   - Management
ADMIN     - System administrators
```

## User Status

```
ACTIVE      - Normal operation
INACTIVE    - Temporarily disabled
SUSPENDED   - Account suspended
```

---

## Code Integration Examples

### Send Appointment Notification
```javascript
const notificationService = require('./services/notifications/notificationService');

// After appointment creation
await notificationService.sendAppointmentNotification(
  appointment.id,
  'confirmation'
);
```

### Send Payment Notification
```javascript
// After successful payment
await notificationService.sendPaymentNotification(
  payment.id,
  'confirmation'
);
```

### Send Welcome Notification
```javascript
const notificationTemplates = require('./utils/notificationTemplates');

const welcomeNotif = notificationTemplates.welcomeNotification(user);
await notificationService.sendPushNotification(
  user.id,
  welcomeNotif.title,
  welcomeNotif.body,
  welcomeNotif.data
);
```

### Use Notification Templates
```javascript
const templates = require('./utils/notificationTemplates');

// Appointment confirmation
const notif = templates.appointmentConfirmationNotification(appointment);
// Returns: { title, body, data }

// Payment confirmation
const notif = templates.paymentConfirmationNotification(payment);

// Loyalty points
const notif = templates.loyaltyPointsEarnedNotification(points, total);
```

---

## Testing with cURL

### Get Notifications
```bash
curl -X GET "http://localhost:3000/api/notifications/my-notifications?page=1" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Send Notification (Admin)
```bash
curl -X POST http://localhost:3000/api/notifications/send \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "user-uuid",
    "title": "Test",
    "message": "Test message",
    "channels": ["PUSH"]
  }'
```

### Update Profile
```bash
curl -X PUT http://localhost:3000/api/users/profile \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "John",
    "lastName": "Doe"
  }'
```

### Upload Image
```bash
curl -X POST http://localhost:3000/api/users/profile/image \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "image=@photo.jpg"
```

---

## Common Response Codes

- **200**: Success
- **201**: Created
- **400**: Bad Request (validation error)
- **401**: Unauthorized (invalid token)
- **403**: Forbidden (insufficient permissions)
- **404**: Not Found
- **500**: Internal Server Error

---

## Validation Rules

### Profile Update
- firstName: 2-50 characters
- lastName: 2-50 characters
- phone: E.164 format (+12345678900)
- email: Valid email address

### File Upload
- Image formats: jpeg, jpg, png, gif, webp
- Max size: 5MB
- Documents: pdf, doc, docx, txt, xls, xlsx
- Max size (docs): 10MB

### Query Parameters
- page: >= 1
- limit: 1-100
- sortOrder: asc | desc

---

## Environment Variables

```env
# Database
DATABASE_URL=postgresql://user:pass@host:5432/db

# JWT
JWT_SECRET=your-secret-key
JWT_EXPIRE=7d

# Firebase
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY=your-private-key
FIREBASE_CLIENT_EMAIL=your-client-email

# Twilio
TWILIO_ACCOUNT_SID=your-account-sid
TWILIO_AUTH_TOKEN=your-auth-token
TWILIO_PHONE_NUMBER=+1234567890

# SendGrid
SENDGRID_API_KEY=your-api-key
SENDGRID_FROM_EMAIL=noreply@towncar.com
```

---

## File Locations

```
src/
├── services/
│   ├── notifications/notificationService.js
│   └── users/userService.js
├── controllers/
│   ├── notificationController.js
│   └── userController.js
├── routes/
│   ├── notifications.js
│   └── users.js
├── validators/
│   └── userValidator.js
├── middleware/
│   └── upload.js
└── utils/
    └── notificationTemplates.js

uploads/
├── profiles/    (profile images)
├── documents/   (PDF, DOC files)
└── vehicles/    (vehicle images)
```

---

## Troubleshooting

**Notification not sent?**
- Check FCM/Twilio/SendGrid credentials
- Verify user has device token
- Check logs for errors

**File upload fails?**
- Verify file size < 5MB
- Check file format
- Ensure uploads/ directory exists

**Email already exists?**
- Expected for uniqueness validation
- User should use different email

**Not authorized?**
- Check JWT token validity
- Verify user role permissions
- Ensure correct Authorization header

---

## Documentation Links

- [Full Documentation](./NOTIFICATIONS_USER_MODULE.md) - Complete guide
- [Implementation Report](./NOTIFICATIONS_USER_IMPLEMENTATION_REPORT.md) - Technical details
- [API Documentation](./API_DOCUMENTATION.md) - All API endpoints
- [Integration Guide](./INTEGRATIONS_QUICK_START.md) - Third-party setup

---

## Support

For issues or questions:
1. Check this quick reference
2. Review full documentation
3. Check code comments
4. Review error logs
5. Test with provided cURL examples

---

**Last Updated**: October 30, 2025
**Version**: 1.0.0
**Status**: Production Ready
