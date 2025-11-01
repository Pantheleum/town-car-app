# SendGrid Email Integration

## Overview

SendGrid integration provides email functionality for transactional and marketing communications.

## Setup Instructions

### 1. Create SendGrid Account
1. Go to [SendGrid](https://sendgrid.com)
2. Sign up (free tier: 100 emails/day)
3. Verify your email

### 2. Create API Key
1. Go to Settings > API Keys
2. Create API Key with "Full Access"
3. Copy the API key (starts with `SG.`)

### 3. Verify Sender Identity
1. Go to Settings > Sender Authentication
2. Verify a single sender email OR
3. Authenticate your domain (recommended for production)

### 4. Environment Variables
```bash
SENDGRID_API_KEY=SG.your_api_key_here
SENDGRID_FROM_EMAIL=noreply@towncar.com
SENDGRID_FROM_NAME=Town Car
```

## Usage Examples

### Send Welcome Email
```javascript
const emailService = require('./integrations/sendgrid/emailService');
await emailService.sendWelcomeEmail(user);
```

### Send Appointment Confirmation
```javascript
await emailService.sendAppointmentConfirmation(user, appointment);
```

### Send Custom Email
```javascript
await emailService.sendEmail(
  'user@example.com',
  'Subject Line',
  '<h1>HTML Content</h1>',
  'Plain text content'
);
```

## Email Templates

All templates are HTML-based with responsive design:
- Welcome email
- Appointment confirmation
- Payment receipt
- Password reset
- Service completion

## Testing

```bash
node scripts/test-integrations/test-sendgrid.js
```

## Cost Estimates

- **Free**: 100 emails/day forever
- **Essentials**: $15/month for 40,000 emails
- **Pro**: $60/month for 100,000 emails

For 5,000 emails/month: **$0** (free tier)

## Best Practices

1. Always verify sender email/domain
2. Include unsubscribe link in marketing emails
3. Monitor bounce and spam rates
4. Use template IDs for frequently sent emails
5. Test emails before sending to large lists

## Troubleshooting

**401 Unauthorized**: Check API key is correct and has permissions
**403 Forbidden**: Verify sender email in SendGrid
**Bad Request**: Check email format and required fields
