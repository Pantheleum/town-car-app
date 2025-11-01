# Stripe Payment Integration

## Overview

This module provides complete Stripe payment integration for the Town Car application, including payment processing, refunds, and webhook handling.

## Components

### 1. stripe.js
Core Stripe client configuration and low-level API operations.

### 2. stripeService.js
Business logic wrapper that integrates Stripe with application requirements.

### 3. webhook.js
Webhook handler for processing Stripe events asynchronously.

## Setup Instructions

### 1. Create Stripe Account

1. Go to [https://stripe.com](https://stripe.com)
2. Sign up for an account
3. Complete verification process

### 2. Get API Keys

1. Navigate to Dashboard > Developers > API keys
2. Copy your **Publishable key** (starts with `pk_`)
3. Copy your **Secret key** (starts with `sk_`)
4. For testing, use **Test mode** keys

### 3. Configure Webhook

1. Go to Dashboard > Developers > Webhooks
2. Click "Add endpoint"
3. Enter your webhook URL: `https://your-domain.com/api/v1/stripe/webhook`
4. Select events to listen to:
   - `payment_intent.succeeded`
   - `payment_intent.payment_failed`
   - `payment_intent.canceled`
   - `charge.refunded`
   - `charge.dispute.created`
   - `customer.created`
   - `customer.updated`
5. Copy the **Webhook signing secret** (starts with `whsec_`)

### 4. Environment Variables

Add these variables to your `.env` file:

```bash
STRIPE_SECRET_KEY=sk_test_your_secret_key_here
STRIPE_PUBLISHABLE_KEY=pk_test_your_publishable_key_here
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret_here
```

### 5. Update Application Routes

Add the webhook route to your main app.js or routes:

```javascript
const stripeWebhook = require('./integrations/stripe/webhook');
app.use('/api/v1/stripe', stripeWebhook);
```

**Important**: The webhook route must use raw body parsing. Configure this before JSON parsing:

```javascript
// In app.js, before express.json()
app.use('/api/v1/stripe/webhook', express.raw({ type: 'application/json' }));
app.use(express.json());
```

## Usage Examples

### Create Payment Intent

```javascript
const stripeService = require('./integrations/stripe/stripeService');

// Create payment for appointment
const payment = await stripeService.createPaymentIntent({
  amount: 150.00,
  currency: 'usd',
  userId: 'user-123',
  appointmentId: 'appt-456',
  description: 'Oil change service'
});

// Return client secret to frontend
res.json({
  clientSecret: payment.clientSecret,
  paymentIntentId: payment.paymentIntentId
});
```

### Process Refund

```javascript
// Full refund
const refund = await stripeService.processRefund(
  'appt-456',
  null,
  'requested_by_customer'
);

// Partial refund
const partialRefund = await stripeService.processRefund(
  'appt-456',
  50.00,
  'service_not_rendered'
);
```

### Get Payment History

```javascript
const history = await stripeService.getPaymentHistory('user-123');
console.log(history);
```

## Testing with Stripe CLI

### Install Stripe CLI

```bash
# macOS
brew install stripe/stripe-cli/stripe

# Windows
scoop bucket add stripe https://github.com/stripe/scoop-stripe-cli.git
scoop install stripe

# Linux
wget https://github.com/stripe/stripe-cli/releases/download/vX.X.X/stripe_X.X.X_linux_x86_64.tar.gz
tar -xvf stripe_X.X.X_linux_x86_64.tar.gz
```

### Login to Stripe

```bash
stripe login
```

### Forward Webhooks to Local Server

```bash
stripe listen --forward-to localhost:3000/api/v1/stripe/webhook
```

This will output a webhook signing secret. Update your `.env` file with this secret.

### Trigger Test Events

```bash
# Successful payment
stripe trigger payment_intent.succeeded

# Failed payment
stripe trigger payment_intent.payment_failed

# Refund
stripe trigger charge.refunded
```

## Test Cards

Use these test card numbers in test mode:

| Card Number | Description |
|------------|-------------|
| 4242 4242 4242 4242 | Success |
| 4000 0000 0000 9995 | Declined |
| 4000 0000 0000 3220 | 3D Secure required |
| 4000 0025 0000 3155 | Disputed charge |

- Use any future expiration date
- Use any 3-digit CVC
- Use any postal code

## Webhook Event Handling

The system handles these webhook events:

### payment_intent.succeeded
- Updates payment status to 'succeeded'
- Updates appointment payment status to 'paid'
- Triggers confirmation email and push notification

### payment_intent.payment_failed
- Updates payment status to 'failed'
- Records error message
- Notifies user of failure

### payment_intent.canceled
- Updates payment status to 'canceled'
- Updates appointment if applicable

### charge.refunded
- Creates refund record
- Updates payment status
- Sends refund confirmation

### charge.dispute.created
- Logs dispute for admin review
- Alerts system administrators

## Error Codes and Handling

### Common Stripe Errors

| Error Type | Description | Handling |
|-----------|-------------|----------|
| card_declined | Card was declined | Ask user to try different card |
| insufficient_funds | Insufficient funds | Suggest lower amount or different card |
| expired_card | Card expired | Request updated card information |
| incorrect_cvc | CVC check failed | Request correct CVC |
| processing_error | Stripe processing error | Retry transaction |
| rate_limit_error | Too many requests | Implement exponential backoff |

### Error Response Format

```javascript
{
  "error": true,
  "message": "Card declined: insufficient_funds",
  "code": "card_declined",
  "type": "StripeCardError"
}
```

## Security Best Practices

1. **Never expose secret keys**: Keep `STRIPE_SECRET_KEY` on server only
2. **Always verify webhooks**: Use webhook signatures to verify authenticity
3. **Use HTTPS**: Webhooks must be sent to HTTPS endpoints in production
4. **Validate amounts**: Always validate payment amounts server-side
5. **Implement idempotency**: Use idempotency keys for critical operations
6. **Log security events**: Monitor for suspicious payment patterns
7. **PCI compliance**: Never store card details on your server

## Production Checklist

- [ ] Switch from test keys to live keys
- [ ] Configure production webhook endpoint
- [ ] Enable webhook signature verification
- [ ] Set up monitoring and alerts
- [ ] Configure automatic retries for failed webhooks
- [ ] Implement proper error logging
- [ ] Set up Stripe Radar for fraud detection
- [ ] Review and adjust rate limits
- [ ] Configure email notifications for disputes
- [ ] Test webhook endpoints with Stripe CLI

## Monitoring and Logging

All Stripe operations are logged with Winston logger:

```javascript
logger.info('Payment intent created', { paymentIntentId, amount });
logger.error('Payment failed', { error, paymentIntentId });
logger.warn('Dispute created', { disputeId, amount });
```

Monitor these logs for:
- Failed payments
- Declined cards
- Refund requests
- Disputes
- Webhook errors

## Cost Estimate

### Stripe Fees (US)

- **Online payments**: 2.9% + $0.30 per successful charge
- **International cards**: +1.5%
- **Currency conversion**: +1%
- **Disputes**: $15.00 per dispute (refunded if you win)

### Example Calculations

| Transaction | Fee |
|------------|-----|
| $50.00 | $1.75 |
| $100.00 | $3.20 |
| $200.00 | $6.10 |

### Monthly Estimates

For 1000 transactions at $100 average:
- Stripe fees: ~$3,200
- Net revenue: $96,800

## Rate Limits

- **API requests**: 100 requests per second (test mode)
- **API requests**: 1000 requests per second (live mode)
- **Webhooks**: Automatically retried with exponential backoff

## Support and Resources

- [Stripe Documentation](https://stripe.com/docs)
- [Stripe API Reference](https://stripe.com/docs/api)
- [Stripe Testing Guide](https://stripe.com/docs/testing)
- [Webhook Best Practices](https://stripe.com/docs/webhooks/best-practices)
- [Stripe Support](https://support.stripe.com)

## Troubleshooting

### Webhook Not Receiving Events

1. Check webhook URL is publicly accessible
2. Verify webhook secret is correct
3. Check server logs for errors
4. Test with Stripe CLI
5. Verify HTTPS is configured (production)

### Payment Intent Creation Fails

1. Verify API keys are correct
2. Check amount is valid (> 0)
3. Verify user exists in database
4. Check network connectivity
5. Review error logs

### Refund Fails

1. Verify payment was successful
2. Check sufficient funds available
3. Verify refund amount doesn't exceed original
4. Check payment intent ID is correct

## Next Steps

1. Integrate with SendGrid for payment confirmation emails
2. Integrate with Firebase for push notifications
3. Implement payment analytics dashboard
4. Set up automated refund policies
5. Configure fraud detection rules
6. Implement subscription billing (if needed)
