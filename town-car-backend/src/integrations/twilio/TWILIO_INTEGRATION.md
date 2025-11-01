# Twilio SMS Integration

## Overview

Twilio integration provides SMS messaging capabilities for the Town Car application, including appointment notifications, payment confirmations, and OTP verification.

## Components

- **twilio.js**: Core Twilio client configuration
- **twilioService.js**: Business logic wrapper for SMS operations
- **smsTemplates.js**: Pre-formatted SMS message templates

## Setup Instructions

### 1. Create Twilio Account

1. Go to [Twilio Console](https://www.twilio.com/console)
2. Sign up for a free trial account ($15 credit)
3. Verify your email and phone number

### 2. Get Twilio Credentials

1. From the Dashboard, copy:
   - **Account SID** (starts with `AC...`)
   - **Auth Token** (click to reveal)

### 3. Get a Phone Number

1. Go to Phone Numbers > Manage > Buy a number
2. Select a number with SMS capabilities
3. Purchase the number (free trial credit available)
4. Copy the phone number (E.164 format: +1234567890)

### 4. Environment Variables

```bash
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_auth_token_here
TWILIO_PHONE_NUMBER=+1234567890
TWILIO_VERIFY_SERVICE_SID=VAxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx  # Optional, for OTP
```

## Usage Examples

### Send Appointment Confirmation
```javascript
const twilioService = require('./integrations/twilio/twilioService');

await twilioService.sendAppointmentConfirmation(appointment);
```

### Send Custom SMS
```javascript
await twilioService.sendSMS(
  '+1234567890',
  'Your appointment is confirmed!'
);
```

### Send OTP
```javascript
const code = '123456';
await twilioService.sendOTP('+1234567890', code);
```

## Testing

Use Twilio test credentials for development:
- **Test Account SID**: `ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`
- **Test Auth Token**: Available in console
- **Test Numbers**: Magic phone numbers that don't send actual SMS

## Cost Estimates

- **SMS (US)**: $0.0079 per message sent
- **SMS (International)**: $0.05 - $0.50 per message
- **Phone Number**: $1.00/month

### Monthly Estimate (1000 messages)
- Total: ~$8-10/month

## Rate Limits

- **Free Trial**: 500 SMS/day
- **Paid Account**: No hard limit, but rate limiting applies
- **Best Practice**: Implement exponential backoff

## Support

- [Twilio Documentation](https://www.twilio.com/docs/sms)
- [SMS Best Practices](https://www.twilio.com/docs/sms/best-practices)
