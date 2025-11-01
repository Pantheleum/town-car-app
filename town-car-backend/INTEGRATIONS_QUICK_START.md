# Integrations Quick Start Guide

## Get Started in 5 Minutes

This guide will help you quickly set up and test all third-party integrations for the Town Car application.

---

## Step 1: Install Dependencies (30 seconds)

```bash
cd town-car-backend
npm install
```

This installs all required packages including:
- Stripe SDK
- Firebase Admin SDK
- Twilio SDK
- SendGrid SDK
- AWS SDK

---

## Step 2: Configure Environment (2 minutes)

```bash
# Copy environment template
cp .env.example .env
```

Edit `.env` and add your credentials for services you want to use:

### Minimum Configuration (Development)

```env
# Only configure the services you want to test
# All services are optional and can be enabled independently

# Stripe (for payments)
STRIPE_SECRET_KEY=sk_test_your_key_here
STRIPE_PUBLISHABLE_KEY=pk_test_your_key_here

# Leave others empty for now - services will gracefully degrade
```

---

## Step 3: Test Integrations (1 minute)

```bash
# Test all configured integrations
npm run test:integrations
```

This will show which services are configured and working.

---

## Step 4: Use in Your Code (1 minute)

### Example: Send Payment Confirmation

```javascript
// In your route/controller
const stripeService = require('./integrations/stripe/stripeService');
const twilioService = require('./integrations/twilio/twilioService');
const emailService = require('./integrations/sendgrid/emailService');

// Process payment
const payment = await stripeService.createPaymentIntent({
  amount: 99.99,
  userId: req.user.id,
  appointmentId: appointment.id
});

// Send notifications
await twilioService.sendPaymentConfirmation(payment);
await emailService.sendPaymentReceipt(user, payment, appointment);
```

---

## Service Setup (When Ready)

### Stripe (Payment Processing)
1. Go to [stripe.com](https://stripe.com) → Sign up
2. Dashboard → Developers → API keys
3. Copy test keys to `.env`
4. **Time**: 5 minutes

### Firebase (Push Notifications)
1. Go to [console.firebase.google.com](https://console.firebase.google.com)
2. Create project → Download service account JSON
3. Save to `config/firebase-service-account.json`
4. **Time**: 10 minutes

### Twilio (SMS)
1. Go to [twilio.com](https://twilio.com) → Sign up (free trial)
2. Get free trial number
3. Copy credentials to `.env`
4. **Time**: 5 minutes

### SendGrid (Email)
1. Go to [sendgrid.com](https://sendgrid.com) → Sign up (free 100/day)
2. Create API key
3. Verify sender email
4. **Time**: 5 minutes

### AWS S3 (File Storage)
1. Go to [aws.amazon.com](https://aws.amazon.com) → Sign up
2. Create S3 bucket
3. Create IAM user with S3 access
4. **Time**: 10 minutes

---

## Testing Each Service

### Test Stripe
```bash
node scripts/test-integrations/test-stripe.js
```

### Test Firebase
```bash
node scripts/test-integrations/test-firebase.js
```

### Test Twilio
```bash
node scripts/test-integrations/test-twilio.js
```

### Test SendGrid
```bash
node scripts/test-integrations/test-sendgrid.js
```

### Test All
```bash
npm run test:integrations
```

---

## Check Integration Status

```javascript
const integrationConfig = require('./src/config/integrations');

// Check which services are enabled
console.log(integrationConfig.getEnabledIntegrations());
// Output: ['stripe', 'sendgrid']

// Get health status
console.log(integrationConfig.getHealthStatus());
// Output: { stripe: { enabled: true, configured: true }, ... }
```

---

## Common Usage Patterns

### 1. Payment Flow

```javascript
// Create payment
const payment = await stripeService.createPaymentIntent({
  amount: 150.00,
  currency: 'usd',
  userId: user.id,
  appointmentId: appointment.id
});

// Send confirmation
await twilioService.sendPaymentConfirmation(payment);
await emailService.sendPaymentReceipt(user, payment, appointment);
```

### 2. Appointment Notifications

```javascript
// When appointment is created
await twilioService.sendAppointmentConfirmation(appointment);
await emailService.sendAppointmentConfirmation(user, appointment);

// 24 hours before appointment
await twilioService.sendAppointmentReminder(appointment, '24h');
await emailService.sendAppointmentReminder(user, appointment);

// When service is complete
await fcmService.sendToUser(
  user.id,
  'Service Complete',
  'Your vehicle is ready for pickup!'
);
```

### 3. User Registration

```javascript
// Send welcome communications
await twilioService.sendWelcomeSMS(user);
await emailService.sendWelcomeEmail(user);
```

### 4. File Upload

```javascript
// Upload invoice to S3
const result = await s3Service.uploadFile(
  file,
  `invoices/${appointment.id}/invoice.pdf`,
  { contentType: 'application/pdf' }
);

// Get temporary download URL
const url = await s3Service.getSignedUrl(result.key, 3600);
```

---

## Documentation

### Quick Reference
- **Overview**: `src/integrations/INTEGRATIONS_OVERVIEW.md`
- **Implementation Report**: `INTEGRATION_IMPLEMENTATION_REPORT.md`

### Service-Specific Docs
- **Stripe**: `src/integrations/stripe/STRIPE_INTEGRATION.md`
- **Firebase**: `src/integrations/firebase/FIREBASE_INTEGRATION.md`
- **Twilio**: `src/integrations/twilio/TWILIO_INTEGRATION.md`
- **SendGrid**: `src/integrations/sendgrid/SENDGRID_INTEGRATION.md`
- **AWS S3**: `src/integrations/aws/AWS_S3_INTEGRATION.md`

---

## Pro Tips

1. **Start Small**: Configure one service at a time
2. **Use Test Mode**: All services have test/sandbox modes
3. **Check Logs**: `logs/app.log` shows all integration activity
4. **Free Tiers**: Most services offer generous free tiers
5. **Graceful Degradation**: Services degrade gracefully if not configured

---

## Troubleshooting

### "Service not initialized" warnings
**Solution**: Service credentials not in `.env` - this is normal if you haven't configured that service yet.

### Stripe webhook signature verification failed
**Solution**: Run `stripe listen --print-secret` and update `STRIPE_WEBHOOK_SECRET`

### Firebase not initializing
**Solution**: Check `firebase-service-account.json` exists and path is correct

### Twilio "Invalid phone number"
**Solution**: Use E.164 format: `+1234567890`

### SendGrid "401 Unauthorized"
**Solution**: Verify API key and sender email is verified

---

## Need Help?

1. Check the comprehensive docs in `src/integrations/`
2. Run test scripts to diagnose issues
3. Review logs in `logs/app.log`
4. Check service dashboards for errors

---

## What's Next?

1. ✅ Install dependencies
2. ✅ Configure environment
3. ✅ Test integrations
4. ⏭️ Integrate into your routes
5. ⏭️ Test end-to-end
6. ⏭️ Deploy to production

**Ready to integrate?** Start with the service most critical to your app (probably Stripe for payments).

---

**Happy integrating! 🚀**
