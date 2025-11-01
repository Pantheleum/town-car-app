# Webhook Setup Fix - Required Action

## Issue

The Stripe webhook endpoint requires **raw body parsing** instead of JSON parsing. However, the current `app.js` applies `express.json()` globally to all routes, which will cause webhook signature verification to fail.

## Why This Matters

Stripe calculates the webhook signature based on the **raw request body**. If Express parses the body as JSON before the webhook handler receives it, the signature verification will fail with an error like:

```
Webhook Error: No signatures found matching the expected signature for payload
```

## Solution Options

### Option 1: Conditional Body Parsing (Recommended)

Modify `src/app.js` to skip JSON parsing for the webhook route:

```javascript
// app.js

const express = require('express');
const app = express();

// ... other middleware ...

// API version prefix
const API_VERSION = process.env.API_VERSION || 'v1';

// Conditional body parser - skip webhook route
app.use((req, res, next) => {
  if (req.originalUrl === `/api/${API_VERSION}/payments/webhook`) {
    // Skip JSON parsing for webhook - it needs raw body
    next();
  } else {
    // Apply JSON parser for all other routes
    express.json({ limit: '10mb' })(req, res, next);
  }
});

app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ... rest of app.js ...
```

### Option 2: Separate Webhook Route (Alternative)

Mount the webhook route separately BEFORE the body parser:

```javascript
// app.js

const express = require('express');
const app = express();

// ... other middleware (cors, helmet, etc.) ...

const API_VERSION = process.env.API_VERSION || 'v1';

// Import webhook handler separately
const { webhook } = require('./controllers/paymentController');
const stripeService = require('./integrations/stripe/stripeService');

// Mount webhook BEFORE body parser (needs raw body)
app.post(
  `/api/${API_VERSION}/payments/webhook`,
  express.raw({ type: 'application/json' }),
  async (req, res, next) => {
    try {
      const sig = req.headers['stripe-signature'];
      if (!sig) {
        return res.status(400).json({ error: 'Missing stripe-signature' });
      }

      const event = stripeService.constructWebhookEvent(req.body, sig);
      await paymentService.handleStripeWebhook(event);
      res.json({ received: true });
    } catch (error) {
      next(error);
    }
  }
);

// NOW apply body parser for all other routes
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Mount other routes (which will have JSON-parsed bodies)
const paymentRoutes = require('./routes/payments');
app.use(`/api/${API_VERSION}/payments`, paymentRoutes);

// ... rest of app.js ...
```

Then remove the webhook route from `src/routes/payments.js`:

```javascript
// src/routes/payments.js

// DELETE this route (now in app.js):
// router.post('/webhook', express.raw({ type: 'application/json' }), paymentController.webhook);
```

## Testing the Fix

### 1. Local Testing with Stripe CLI

```bash
# Install Stripe CLI
brew install stripe/stripe-cli/stripe  # macOS
# OR download from https://stripe.com/docs/stripe-cli

# Login to Stripe
stripe login

# Forward webhooks to local endpoint
stripe listen --forward-to http://localhost:5000/api/v1/payments/webhook
```

You should see:
```
> Ready! Your webhook signing secret is whsec_xxxxxxxxxxxx
```

Copy the webhook secret and add to `.env`:
```env
STRIPE_WEBHOOK_SECRET=whsec_xxxxxxxxxxxx
```

### 2. Trigger Test Event

In another terminal:
```bash
stripe trigger payment_intent.succeeded
```

### 3. Verify Success

Check your application logs. You should see:
```
Payment success webhook processed for {payment_id}
```

If you see an error about signature verification, the fix was not applied correctly.

## Production Setup

### 1. Configure Webhook in Stripe Dashboard

1. Go to https://dashboard.stripe.com/webhooks
2. Click **Add endpoint**
3. Enter your production URL:
   ```
   https://yourdomain.com/api/v1/payments/webhook
   ```
4. Select events to listen for:
   - `payment_intent.succeeded`
   - `payment_intent.payment_failed`
   - `charge.refunded`
5. Click **Add endpoint**

### 2. Copy Webhook Signing Secret

1. Click on the newly created webhook
2. Reveal the **Signing secret**
3. Copy it
4. Add to production `.env`:
   ```env
   STRIPE_WEBHOOK_SECRET=whsec_xxxxxxxxxxxx
   ```

### 3. Test Production Webhook

Use Stripe Dashboard to send test events:
1. Go to Webhooks → Your Endpoint
2. Click **Send test webhook**
3. Select `payment_intent.succeeded`
4. Click **Send test webhook**

Check your logs to verify it was processed successfully.

## Verification Checklist

- [ ] Webhook route mounted BEFORE body parser or uses conditional parsing
- [ ] `STRIPE_WEBHOOK_SECRET` set in `.env`
- [ ] Local testing with Stripe CLI successful
- [ ] Test webhook triggers database updates
- [ ] Payment status changes from PENDING to COMPLETED
- [ ] Appointment status updates to CONFIRMED
- [ ] Notification created for customer
- [ ] No signature verification errors in logs

## Common Errors

### Error: "No signatures found matching the expected signature"

**Cause:** Body was JSON-parsed before webhook handler

**Solution:** Apply Option 1 or 2 above

### Error: "Missing stripe-signature header"

**Cause:** Request not from Stripe or header not forwarded

**Solution:**
- Verify webhook URL is correct
- Check if proxy/load balancer is stripping headers
- Test with Stripe CLI locally

### Error: "Webhook secret not configured"

**Cause:** `STRIPE_WEBHOOK_SECRET` not in environment

**Solution:** Add to `.env` file and restart server

## Support

If issues persist:
1. Enable debug logging in `src/config/logger.js`
2. Check Stripe webhook delivery logs in Dashboard
3. Verify webhook endpoint is publicly accessible
4. Check firewall/security group settings

## Quick Reference

**Webhook Endpoint:**
```
POST /api/v1/payments/webhook
```

**Headers Required:**
```
stripe-signature: t=1234567890,v1=xxx
Content-Type: application/json
```

**Response:**
```json
{ "received": true }
```

**Events Handled:**
- `payment_intent.succeeded` → Updates payment to COMPLETED
- `payment_intent.payment_failed` → Updates payment to FAILED
- `charge.refunded` → Logs refund completion

---

**Created:** October 30, 2025
**Priority:** HIGH - Required for production deployment
**Estimated Time:** 30 minutes
