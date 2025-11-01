# Third-Party Integrations Overview

## Table of Contents

1. [Introduction](#introduction)
2. [Available Integrations](#available-integrations)
3. [Quick Start](#quick-start)
4. [Configuration](#configuration)
5. [Testing](#testing)
6. [Cost Estimates](#cost-estimates)
7. [Rate Limits](#rate-limits)
8. [Security Best Practices](#security-best-practices)
9. [Troubleshooting](#troubleshooting)
10. [Production Deployment](#production-deployment)

---

## Introduction

The Town Car application integrates with several third-party services to provide comprehensive functionality:

- **Stripe**: Payment processing for appointments and services
- **Firebase**: Push notifications, authentication, and cloud storage
- **Twilio**: SMS notifications for appointments and updates
- **SendGrid**: Email notifications and communication
- **AWS S3**: File storage for invoices, receipts, and documents

All integrations are **optional** and can be enabled/disabled independently based on your requirements.

---

## Available Integrations

### 1. Stripe Payment Processing

**Purpose**: Handle payment transactions, refunds, and subscriptions

**Files**:
- `src/integrations/stripe/stripe.js` - Client configuration
- `src/integrations/stripe/stripeService.js` - Business logic
- `src/integrations/stripe/webhook.js` - Webhook handler
- `src/integrations/stripe/STRIPE_INTEGRATION.md` - Detailed documentation

**Key Features**:
- Payment intent creation and confirmation
- Automatic refund processing
- Webhook event handling
- Customer management
- Payment history tracking

**Status Check**:
```javascript
const integrationConfig = require('./config/integrations');
console.log(integrationConfig.isEnabled('stripe')); // true/false
```

---

### 2. Firebase Integration

**Purpose**: Push notifications, authentication, and file storage

**Files**:
- `src/integrations/firebase/firebase.js` - Admin SDK initialization
- `src/integrations/firebase/fcm.js` - Cloud Messaging
- `src/integrations/firebase/firebaseAuth.js` - Authentication
- `src/integrations/firebase/storage.js` - Cloud Storage
- `src/integrations/firebase/FIREBASE_INTEGRATION.md` - Detailed documentation

**Key Features**:
- Push notifications to mobile devices
- User authentication and token verification
- File upload and storage
- Topic-based messaging
- Custom claims for role-based access

---

### 3. Twilio SMS Integration

**Purpose**: Send SMS notifications and verification codes

**Files**:
- `src/integrations/twilio/twilio.js` - Client configuration
- `src/integrations/twilio/twilioService.js` - Business logic
- `src/integrations/twilio/smsTemplates.js` - Message templates
- `src/integrations/twilio/TWILIO_INTEGRATION.md` - Detailed documentation

**Key Features**:
- Appointment confirmations and reminders
- Payment confirmations
- OTP verification
- Status updates
- WhatsApp messaging (optional)

---

### 4. SendGrid Email Integration

**Purpose**: Send transactional and marketing emails

**Files**:
- `src/integrations/sendgrid/sendgrid.js` - Client configuration
- `src/integrations/sendgrid/emailService.js` - Business logic
- `src/integrations/sendgrid/emailTemplates.js` - HTML templates
- `src/integrations/sendgrid/SENDGRID_INTEGRATION.md` - Detailed documentation

**Key Features**:
- Appointment confirmations
- Payment receipts
- Password reset emails
- Welcome emails
- Service completion notifications

---

### 5. AWS S3 Integration

**Purpose**: Store files, invoices, and documents

**Files**:
- `src/integrations/aws/s3.js` - Client configuration
- `src/integrations/aws/s3Service.js` - File operations
- `src/integrations/aws/AWS_S3_INTEGRATION.md` - Detailed documentation

**Key Features**:
- File upload and download
- Signed URL generation
- File deletion and management
- Directory operations
- Public/private file access

---

## Quick Start

### 1. Install Dependencies

All required packages are already in `package.json`:

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` and configure your services:

```bash
cp .env.example .env
```

Edit `.env` and add your API keys for the services you want to use.

### 3. Test Integrations

Run the test suite to verify your configuration:

```bash
# Test all integrations
node scripts/test-integrations/test-all.js

# Test specific integration
node scripts/test-integrations/test-stripe.js
node scripts/test-integrations/test-firebase.js
node scripts/test-integrations/test-twilio.js
node scripts/test-integrations/test-sendgrid.js
```

### 4. Start Using Integrations

```javascript
// Example: Send appointment confirmation
const twilioService = require('./integrations/twilio/twilioService');
const emailService = require('./integrations/sendgrid/emailService');

// SMS notification
await twilioService.sendAppointmentConfirmation(appointment);

// Email notification
await emailService.sendAppointmentConfirmation(user, appointment);
```

---

## Configuration

### Centralized Configuration

All integrations are managed through `src/config/integrations.js`:

```javascript
const integrationConfig = require('./config/integrations');

// Check if service is enabled
if (integrationConfig.isEnabled('stripe')) {
  // Process payment
}

// Get service configuration
const stripeConfig = integrationConfig.get('stripe');

// Get all enabled services
const enabledServices = integrationConfig.getEnabledIntegrations();

// Get health status
const health = integrationConfig.getHealthStatus();
```

### Environment Variables

#### Required for Each Service:

**Stripe**:
```
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
```

**Firebase**:
```
FIREBASE_SERVICE_ACCOUNT_PATH=./config/firebase-service-account.json
FIREBASE_DATABASE_URL=https://your-project.firebaseio.com
FIREBASE_STORAGE_BUCKET=your-project.appspot.com
```

**Twilio**:
```
TWILIO_ACCOUNT_SID=ACxxxx...
TWILIO_AUTH_TOKEN=your_token
TWILIO_PHONE_NUMBER=+1234567890
```

**SendGrid**:
```
SENDGRID_API_KEY=SG.xxx...
SENDGRID_FROM_EMAIL=noreply@towncar.com
SENDGRID_FROM_NAME=Town Car
```

**AWS S3**:
```
AWS_ACCESS_KEY_ID=AKIA...
AWS_SECRET_ACCESS_KEY=your_secret
AWS_REGION=us-east-1
AWS_S3_BUCKET=towncar-storage
```

---

## Testing

### Automated Tests

```bash
# Run all integration tests
npm run test:integrations

# Or manually
node scripts/test-integrations/test-all.js
```

### Manual Testing

#### Stripe
```bash
# Install Stripe CLI
stripe login
stripe listen --forward-to localhost:3000/api/v1/stripe/webhook
stripe trigger payment_intent.succeeded
```

#### Firebase
```bash
# Test push notification
curl -X POST http://localhost:3000/api/v1/notifications/test \
  -H "Content-Type: application/json" \
  -d '{"userId": "user-123", "title": "Test", "body": "Testing FCM"}'
```

#### Twilio
```bash
# Test SMS
curl -X POST http://localhost:3000/api/v1/sms/test \
  -H "Content-Type: application/json" \
  -d '{"to": "+1234567890", "message": "Test SMS"}'
```

#### SendGrid
```bash
# Test email
curl -X POST http://localhost:3000/api/v1/email/test \
  -H "Content-Type: application/json" \
  -d '{"to": "test@example.com", "subject": "Test", "body": "Testing SendGrid"}'
```

---

## Cost Estimates

### Monthly Costs (Estimated for 1,000 active users)

| Service | Usage | Cost per Month | Notes |
|---------|-------|----------------|-------|
| **Stripe** | 500 transactions @ $50 avg | ~$435 | 2.9% + $0.30 per transaction |
| **Firebase** | FCM + Storage (5GB) | $0-5 | Free tier covers most usage |
| **Twilio** | 1,000 SMS | ~$8 | $0.0079 per SMS (US) |
| **SendGrid** | 5,000 emails | $0 | Free up to 100/day |
| **AWS S3** | 10GB storage + transfers | ~$1 | $0.023/GB storage |
| **TOTAL** | | **~$449-454/month** | |

### Cost Optimization Tips

1. **Stripe**: Negotiate rates for high volume
2. **Firebase**: Use Firebase free tier, upgrade only if needed
3. **Twilio**: Buy phone numbers in bulk, use local rates
4. **SendGrid**: Use free tier, upgrade to $15/month for 40k emails
5. **AWS S3**: Enable lifecycle policies to archive old files

---

## Rate Limits

### Service Rate Limits

| Service | Rate Limit | Burst | Notes |
|---------|-----------|-------|-------|
| Stripe | 100 req/sec (test) | 1000 req/sec (live) | Automatic retry with exponential backoff |
| Firebase FCM | 1000 msg/min | Unlimited | Per project |
| Twilio SMS | 200 msg/sec | Varies by account | Contact support to increase |
| SendGrid | Varies by plan | - | Free: 100/day, Paid: based on plan |
| AWS S3 | 3,500 PUT/sec | 5,500 GET/sec | Per prefix |

### Handling Rate Limits

All services implement automatic retry with exponential backoff. Monitor logs for rate limit warnings:

```javascript
logger.warn('Rate limit approached', { service: 'stripe', remaining: 10 });
```

---

## Security Best Practices

### 1. API Keys

- ✅ **DO**: Store keys in environment variables
- ✅ **DO**: Use different keys for dev/staging/production
- ✅ **DO**: Rotate keys regularly
- ❌ **DON'T**: Commit keys to version control
- ❌ **DON'T**: Share keys in logs or error messages
- ❌ **DON'T**: Use production keys in development

### 2. Webhook Security

- ✅ Verify webhook signatures
- ✅ Use HTTPS in production
- ✅ Implement replay attack prevention
- ✅ Log all webhook events

### 3. Data Protection

- ✅ Encrypt sensitive data at rest
- ✅ Use SSL/TLS for all communications
- ✅ Implement proper access controls
- ✅ Regular security audits

### 4. Firebase Security Rules

```javascript
// Example: Secure storage rules
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /user/{userId}/{allPaths=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

---

## Troubleshooting

### Common Issues

#### Stripe: Webhook Signature Verification Failed

**Solution**:
```bash
# Get correct webhook secret
stripe listen --print-secret

# Update .env
STRIPE_WEBHOOK_SECRET=whsec_...

# Restart server
```

#### Firebase: Admin SDK Not Initialized

**Solution**:
1. Check `FIREBASE_SERVICE_ACCOUNT_PATH` points to valid JSON file
2. Ensure file has correct permissions
3. Verify project ID matches Firebase project

#### Twilio: Invalid Phone Number

**Solution**:
```javascript
// Always use E.164 format
const formattedPhone = twilioService.formatPhoneNumber('5551234567', '+1');
// Result: +15551234567
```

#### SendGrid: 401 Unauthorized

**Solution**:
1. Verify API key is correct
2. Check API key has correct permissions
3. Ensure sender email is verified in SendGrid

#### AWS S3: Access Denied

**Solution**:
1. Check IAM permissions for access key
2. Verify bucket name is correct
3. Ensure bucket policy allows operations

---

## Production Deployment

### Pre-Deployment Checklist

#### Stripe
- [ ] Switch to live API keys
- [ ] Configure production webhook endpoint
- [ ] Enable Stripe Radar (fraud detection)
- [ ] Set up monitoring and alerts
- [ ] Test payment flows end-to-end

#### Firebase
- [ ] Create production Firebase project
- [ ] Update service account credentials
- [ ] Configure production storage rules
- [ ] Set up APNs certificates (iOS)
- [ ] Test push notifications on real devices

#### Twilio
- [ ] Upgrade to paid account
- [ ] Purchase production phone number
- [ ] Configure phone number settings
- [ ] Set up message logging
- [ ] Test SMS delivery in production

#### SendGrid
- [ ] Authenticate sender domain
- [ ] Configure DKIM/SPF records
- [ ] Set up IP whitelisting
- [ ] Configure bounce/spam handling
- [ ] Test email deliverability

#### AWS S3
- [ ] Create production S3 bucket
- [ ] Configure bucket policies
- [ ] Enable versioning
- [ ] Set up lifecycle policies
- [ ] Configure CloudFront (optional)

### Monitoring and Logging

**Setup Application Monitoring**:

```javascript
// Example: Monitor integration health
app.get('/health/integrations', (req, res) => {
  const health = integrationConfig.getHealthStatus();
  res.json(health);
});
```

**Key Metrics to Monitor**:
- Payment success/failure rates
- Notification delivery rates
- API error rates
- Response times
- Cost per transaction

### Backup and Disaster Recovery

1. **Regular backups**: Database, configuration, logs
2. **Failover plans**: Alternative providers if needed
3. **Incident response**: Document procedures
4. **Regular testing**: Test backup restoration

---

## Support and Resources

### Official Documentation

- [Stripe Docs](https://stripe.com/docs)
- [Firebase Docs](https://firebase.google.com/docs)
- [Twilio Docs](https://www.twilio.com/docs)
- [SendGrid Docs](https://docs.sendgrid.com/)
- [AWS S3 Docs](https://docs.aws.amazon.com/s3/)

### Community

- [Stripe Discord](https://discord.gg/stripe)
- [Firebase Community](https://firebase.google.com/community)
- [Twilio Community](https://www.twilio.com/community)

### Internal Support

For issues with this implementation:
1. Check integration-specific documentation in each folder
2. Review logs in `logs/app.log`
3. Run test scripts to diagnose issues
4. Check environment variable configuration

---

## Next Steps

1. **Configure Services**: Set up accounts for services you need
2. **Update Environment**: Add API keys to `.env` file
3. **Test Integration**: Run test scripts to verify setup
4. **Implement Features**: Integrate services into your routes/controllers
5. **Monitor Usage**: Set up logging and monitoring
6. **Optimize Costs**: Review usage and optimize as needed

---

## Changelog

### Version 1.0.0 (2024)
- Initial implementation of all integrations
- Comprehensive testing scripts
- Full documentation suite
- Production-ready code

---

**Questions?** Check the individual integration documentation files or contact the development team.
