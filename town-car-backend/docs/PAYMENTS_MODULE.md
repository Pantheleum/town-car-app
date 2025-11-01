# Payment Processing Module Documentation

## Table of Contents
1. [Overview](#overview)
2. [Architecture](#architecture)
3. [Payment Flow](#payment-flow)
4. [API Endpoints](#api-endpoints)
5. [Stripe Integration](#stripe-integration)
6. [Webhook Configuration](#webhook-configuration)
7. [Testing Guide](#testing-guide)
8. [Error Handling](#error-handling)
9. [Security Considerations](#security-considerations)
10. [Receipt Generation](#receipt-generation)
11. [Refund Policies](#refund-policies)

---

## Overview

The Payment Processing Module handles all payment-related operations for the Town Car Service application, including:

- Creating payment intents with Stripe
- Processing payments securely
- Managing refunds
- Generating receipts
- Tracking payment history
- Providing payment analytics for administrators

**Key Features:**
- Secure payment processing via Stripe
- Real-time webhook handling
- Comprehensive receipt generation (JSON, HTML, Plain Text)
- Admin refund processing with audit logging
- Payment statistics and analytics
- Multi-currency support (default: USD)

---

## Architecture

### Module Structure

```
src/
├── services/
│   └── payments/
│       └── paymentService.js          # Business logic layer
├── controllers/
│   └── paymentController.js           # HTTP request handlers
├── routes/
│   └── payments.js                    # Route definitions
├── validators/
│   └── paymentValidator.js            # Joi validation schemas
├── utils/
│   └── receiptFormatter.js            # Receipt formatting utilities
└── integrations/
    └── stripe/
        ├── stripe.js                  # Stripe client wrapper
        └── stripeService.js           # Stripe business logic
```

### Database Models

**Payment Model** (Prisma Schema):
```prisma
model Payment {
  id              String            @id @default(uuid())
  appointmentId   String
  amount          Decimal           @db.Decimal(10, 2)
  taxAmount       Decimal?          @db.Decimal(10, 2)
  totalAmount     Decimal           @db.Decimal(10, 2)
  currency        String            @default("USD")
  status          PaymentStatus     @default(PENDING)
  method          PaymentMethodType
  stripePaymentId String?           @unique
  transactionDate DateTime          @default(now())
  paidAt          DateTime?
  refundedAt      DateTime?
  refundAmount    Decimal?          @db.Decimal(10, 2)
  refundReason    String?
  notes           String?

  appointment     Appointment       @relation(...)
}

enum PaymentStatus {
  PENDING
  PROCESSING
  COMPLETED
  FAILED
  REFUNDED
  CANCELLED
}
```

---

## Payment Flow

### Customer Payment Flow

```
┌─────────────┐
│  Customer   │
│  Books      │
│ Appointment │
└──────┬──────┘
       │
       ▼
┌─────────────────────────────┐
│ 1. Create Payment Intent    │
│    POST /api/v1/payments/   │
│         create-intent        │
└──────────┬──────────────────┘
           │
           ▼
     ┌──────────┐
     │  Stripe  │
     │  Creates │
     │  Intent  │
     └────┬─────┘
          │
          ▼
┌────────────────────────────┐
│ 2. Client receives         │
│    client_secret           │
└──────────┬─────────────────┘
           │
           ▼
┌────────────────────────────┐
│ 3. Customer enters card    │
│    details on frontend     │
│    (Stripe Elements)       │
└──────────┬─────────────────┘
           │
           ▼
┌────────────────────────────┐
│ 4. Confirm Payment         │
│    POST /api/v1/payments/  │
│         confirm             │
└──────────┬─────────────────┘
           │
           ▼
     ┌──────────┐
     │  Stripe  │
     │ Processes│
     │  Payment │
     └────┬─────┘
          │
          ▼
┌────────────────────────────┐
│ 5. Webhook Notification    │
│    payment_intent.succeeded│
└──────────┬─────────────────┘
           │
           ▼
┌────────────────────────────┐
│ 6. Update Database         │
│    - Payment: COMPLETED    │
│    - Appointment: CONFIRMED│
│    - Send Notifications    │
└────────────────────────────┘
```

### Admin Refund Flow

```
┌─────────────┐
│    Admin    │
│  Initiates  │
│   Refund    │
└──────┬──────┘
       │
       ▼
┌─────────────────────────────┐
│ 1. Process Refund           │
│    POST /api/v1/payments/   │
│         :id/refund          │
└──────────┬──────────────────┘
           │
           ▼
     ┌──────────┐
     │  Stripe  │
     │ Processes│
     │  Refund  │
     └────┬─────┘
          │
          ▼
┌────────────────────────────┐
│ 2. Update Database         │
│    - Payment: REFUNDED     │
│    - Create Audit Log      │
│    - Send Notification     │
└────────────────────────────┘
```

---

## API Endpoints

### Customer Endpoints

#### 1. Create Payment Intent
**POST** `/api/v1/payments/create-intent`

Create a Stripe payment intent for an appointment.

**Authorization:** Bearer Token (Customer)

**Request Body:**
```json
{
  "appointmentId": "uuid"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Payment intent created successfully",
  "data": {
    "paymentIntent": {
      "paymentId": "uuid",
      "clientSecret": "pi_xxx_secret_xxx",
      "amount": 150.00,
      "taxAmount": 12.00,
      "totalAmount": 162.00,
      "currency": "USD"
    }
  }
}
```

**Errors:**
- `404`: Appointment not found
- `403`: Not authorized
- `400`: Payment already exists

---

#### 2. Confirm Payment
**POST** `/api/v1/payments/confirm`

Confirm a payment after customer enters card details.

**Authorization:** Bearer Token (Customer)

**Request Body:**
```json
{
  "paymentIntentId": "pi_xxx",
  "paymentMethodId": "pm_xxx" // Optional
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Payment confirmed successfully",
  "data": {
    "payment": {
      "id": "uuid",
      "status": "COMPLETED",
      "amount": 150.00,
      "totalAmount": 162.00,
      "paidAt": "2025-10-30T12:00:00Z"
    }
  }
}
```

---

#### 3. Get My Payment History
**GET** `/api/v1/payments/my-payments`

Retrieve payment history for the authenticated customer.

**Authorization:** Bearer Token (Customer)

**Query Parameters:**
- `page` (number, default: 1)
- `limit` (number, default: 10, max: 100)
- `status` (enum: PENDING, COMPLETED, FAILED, REFUNDED)
- `startDate` (ISO date)
- `endDate` (ISO date)

**Response (200):**
```json
{
  "success": true,
  "message": "Payment history retrieved successfully",
  "data": [
    {
      "id": "uuid",
      "amount": 150.00,
      "totalAmount": 162.00,
      "status": "COMPLETED",
      "method": "CREDIT_CARD",
      "transactionDate": "2025-10-30T12:00:00Z",
      "appointment": {
        "appointmentNumber": "APT-12345",
        "scheduledAt": "2025-11-01T10:00:00Z",
        "vehicle": { ... },
        "services": [ ... ]
      }
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 25,
    "totalPages": 3,
    "hasMore": true
  }
}
```

---

#### 4. Get Payment by ID
**GET** `/api/v1/payments/:id`

Retrieve detailed payment information.

**Authorization:** Bearer Token (Customer/Staff/Admin)

**Response (200):**
```json
{
  "success": true,
  "message": "Payment retrieved successfully",
  "data": {
    "payment": {
      "id": "uuid",
      "amount": 150.00,
      "taxAmount": 12.00,
      "totalAmount": 162.00,
      "status": "COMPLETED",
      "method": "CREDIT_CARD",
      "stripePaymentId": "pi_xxx",
      "appointment": { ... }
    }
  }
}
```

---

#### 5. Get Payment Receipt
**GET** `/api/v1/payments/:id/receipt`

Generate and retrieve a payment receipt.

**Authorization:** Bearer Token (Customer)

**Response (200):**
```json
{
  "success": true,
  "message": "Receipt generated successfully",
  "data": {
    "receipt": {
      "receiptNumber": "REC-123456-ABCD1234",
      "date": "2025-10-30T12:00:00Z",
      "customer": { ... },
      "vehicle": { ... },
      "services": [ ... ],
      "payment": {
        "subtotal": 150.00,
        "tax": 12.00,
        "total": 162.00,
        "method": "Credit Card",
        "transactionId": "pi_xxx"
      }
    }
  }
}
```

---

### Admin/Manager Endpoints

#### 6. Get All Payments
**GET** `/api/v1/payments`

Retrieve all payments with filtering (Admin/Manager only).

**Authorization:** Bearer Token (Admin/Manager)

**Query Parameters:**
- `page`, `limit`, `status`, `startDate`, `endDate` (same as customer endpoint)
- `customerId` (uuid): Filter by customer
- `search` (string): Search query

**Response (200):**
```json
{
  "success": true,
  "message": "Payments retrieved successfully",
  "data": [ ... ],
  "pagination": { ... },
  "summary": {
    "totalRevenue": 15000.00,
    "averageTransactionValue": 162.50,
    "transactionCount": 92
  }
}
```

---

#### 7. Process Refund
**POST** `/api/v1/payments/:id/refund`

Process a refund for a completed payment (Admin/Manager only).

**Authorization:** Bearer Token (Admin/Manager)

**Request Body:**
```json
{
  "amount": 162.00,  // Optional, full refund if not provided
  "reason": "Customer requested refund due to scheduling conflict"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Refund processed successfully",
  "data": {
    "payment": {
      "id": "uuid",
      "status": "REFUNDED",
      "refundAmount": 162.00,
      "refundReason": "Customer requested refund...",
      "refundedAt": "2025-10-30T14:00:00Z"
    }
  }
}
```

**Errors:**
- `404`: Payment not found
- `400`: Payment not completed or already refunded
- `400`: Refund amount exceeds payment amount

---

#### 8. Get Payment Statistics
**GET** `/api/v1/payments/stats`

Retrieve payment statistics and analytics (Admin/Manager only).

**Authorization:** Bearer Token (Admin/Manager)

**Query Parameters:**
- `startDate` (ISO date): Start of date range
- `endDate` (ISO date): End of date range

**Response (200):**
```json
{
  "success": true,
  "message": "Payment statistics retrieved successfully",
  "data": {
    "stats": {
      "totalRevenue": 25000.00,
      "averageTransactionValue": 165.50,
      "transactionCount": 151,
      "refundedAmount": 486.00,
      "refundCount": 3,
      "refundRate": 1.99,
      "paymentMethodBreakdown": [
        {
          "method": "CREDIT_CARD",
          "count": 145,
          "totalAmount": 24000.00
        },
        {
          "method": "CASH",
          "count": 6,
          "totalAmount": 1000.00
        }
      ],
      "dailyRevenue": [
        {
          "date": "2025-10-30",
          "transactionCount": 12,
          "revenue": 1980.00
        }
      ]
    }
  }
}
```

---

### Webhook Endpoint

#### 9. Stripe Webhook
**POST** `/api/v1/payments/webhook`

Handle Stripe webhook events.

**Authorization:** Stripe signature verification

**Headers:**
- `stripe-signature`: Webhook signature

**Request Body:** Raw Stripe event

**Response (200):**
```json
{
  "received": true
}
```

**Handled Events:**
- `payment_intent.succeeded`
- `payment_intent.payment_failed`
- `charge.refunded`

---

## Stripe Integration

### Configuration

Add these environment variables to your `.env` file:

```env
# Stripe Configuration
STRIPE_SECRET_KEY=sk_test_xxxxxxxxxxxx
STRIPE_PUBLISHABLE_KEY=pk_test_xxxxxxxxxxxx
STRIPE_WEBHOOK_SECRET=whsec_xxxxxxxxxxxx
```

### Test Mode

In development, use Stripe's test mode with test API keys.

**Test Credit Cards:**
- Success: `4242 4242 4242 4242`
- Decline: `4000 0000 0000 0002`
- Authentication Required: `4000 0025 0000 3155`
- Expired: `4000 0000 0000 0069`

**Test Details:**
- Expiry: Any future date (e.g., 12/25)
- CVC: Any 3 digits (e.g., 123)
- ZIP: Any 5 digits (e.g., 12345)

### Payment Intent Flow

1. **Backend creates Payment Intent** with metadata
2. **Backend returns client_secret** to frontend
3. **Frontend collects payment details** using Stripe Elements
4. **Frontend confirms payment** with Stripe
5. **Stripe sends webhook** to backend
6. **Backend updates database** based on webhook

---

## Webhook Configuration

### Setup Steps

1. **Install Stripe CLI** (for local testing):
   ```bash
   stripe login
   stripe listen --forward-to localhost:5000/api/v1/payments/webhook
   ```

2. **Configure Webhook in Stripe Dashboard**:
   - Go to Developers → Webhooks
   - Add endpoint: `https://yourdomain.com/api/v1/payments/webhook`
   - Select events:
     - `payment_intent.succeeded`
     - `payment_intent.payment_failed`
     - `charge.refunded`

3. **Copy Webhook Signing Secret**:
   - Add to `.env` as `STRIPE_WEBHOOK_SECRET`

### Webhook Security

The webhook endpoint:
- Uses raw body parser (not JSON)
- Validates Stripe signature
- Returns 400 on invalid signature
- Logs all webhook events

**Example webhook validation:**
```javascript
const sig = req.headers['stripe-signature'];
const event = stripe.webhooks.constructEvent(
  req.body,
  sig,
  process.env.STRIPE_WEBHOOK_SECRET
);
```

---

## Testing Guide

### Manual Testing with Postman

#### Test 1: Create Payment Intent

```bash
POST http://localhost:5000/api/v1/payments/create-intent
Authorization: Bearer <customer_token>
Content-Type: application/json

{
  "appointmentId": "<valid_appointment_id>"
}
```

**Expected:** 201 response with `clientSecret`

---

#### Test 2: Confirm Payment (Simulated)

```bash
POST http://localhost:5000/api/v1/payments/confirm
Authorization: Bearer <customer_token>
Content-Type: application/json

{
  "paymentIntentId": "<payment_intent_id>",
  "paymentMethodId": "pm_test_xxx"
}
```

**Expected:** 200 response with updated payment

---

#### Test 3: Get Payment History

```bash
GET http://localhost:5000/api/v1/payments/my-payments?page=1&limit=10
Authorization: Bearer <customer_token>
```

**Expected:** 200 response with paginated payments

---

#### Test 4: Get Receipt

```bash
GET http://localhost:5000/api/v1/payments/<payment_id>/receipt
Authorization: Bearer <customer_token>
```

**Expected:** 200 response with formatted receipt

---

#### Test 5: Process Refund (Admin)

```bash
POST http://localhost:5000/api/v1/payments/<payment_id>/refund
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "reason": "Testing refund functionality"
}
```

**Expected:** 200 response with refunded payment

---

### Integration Testing

```javascript
describe('Payment Processing', () => {
  it('should create payment intent', async () => {
    const res = await request(app)
      .post('/api/v1/payments/create-intent')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ appointmentId: testAppointmentId })
      .expect(201);

    expect(res.body.data.paymentIntent).toHaveProperty('clientSecret');
  });

  it('should process refund', async () => {
    const res = await request(app)
      .post(`/api/v1/payments/${paymentId}/refund`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ reason: 'Test refund' })
      .expect(200);

    expect(res.body.data.payment.status).toBe('REFUNDED');
  });
});
```

---

## Error Handling

### Error Codes

| Status | Code | Description |
|--------|------|-------------|
| 400 | PAYMENT_EXISTS | Payment already exists for appointment |
| 400 | INVALID_AMOUNT | Payment amount is invalid |
| 400 | ALREADY_REFUNDED | Payment has already been refunded |
| 400 | REFUND_EXCEEDS_AMOUNT | Refund amount exceeds payment amount |
| 400 | PAYMENT_NOT_COMPLETED | Only completed payments can be refunded |
| 400 | RECEIPT_NOT_AVAILABLE | Receipt only available for completed payments |
| 401 | UNAUTHORIZED | Missing or invalid authentication token |
| 403 | FORBIDDEN | User not authorized for this operation |
| 404 | PAYMENT_NOT_FOUND | Payment does not exist |
| 404 | APPOINTMENT_NOT_FOUND | Appointment does not exist |
| 500 | STRIPE_ERROR | Error communicating with Stripe |
| 500 | DATABASE_ERROR | Database operation failed |

### Error Response Format

```json
{
  "success": false,
  "message": "Payment already exists for this appointment",
  "errors": [
    {
      "field": "appointmentId",
      "message": "A payment is already associated with this appointment"
    }
  ],
  "timestamp": "2025-10-30T12:00:00Z"
}
```

---

## Security Considerations

### 1. PCI Compliance

**Never store card details in your database:**
- Card numbers
- CVV codes
- Expiry dates

Use Stripe's tokenization instead.

### 2. Authentication & Authorization

- All endpoints require authentication (except webhook)
- Customer can only access their own payments
- Admin/Manager required for refunds and statistics
- Webhook uses Stripe signature verification

### 3. Data Validation

- All inputs validated with Joi schemas
- UUID validation for IDs
- Date range validation
- Amount validation (positive, 2 decimals)

### 4. Audit Logging

All refunds are logged:
```javascript
await prisma.auditLog.create({
  data: {
    userId: adminId,
    action: 'REFUND_PROCESSED',
    entityType: 'Payment',
    entityId: paymentId,
    changes: { refundAmount, reason }
  }
});
```

### 5. Webhook Security

- Validate Stripe signature on every webhook
- Use raw body parser (not JSON)
- Log all webhook events
- Idempotent webhook handling

### 6. Environment Variables

Never commit:
- Stripe secret keys
- Webhook secrets
- Database credentials

Use `.env` file and add to `.gitignore`.

---

## Receipt Generation

### Receipt Formats

The system supports three receipt formats:

1. **JSON** (default): Structured data for API consumption
2. **HTML**: Email-ready formatted receipt
3. **Plain Text**: Printer-friendly format

### Usage Examples

#### JSON Format
```javascript
const receipt = await paymentService.generateReceipt(paymentId, userId);
// Returns structured receipt object
```

#### HTML Format (Email)
```javascript
const { formatReceiptForEmail } = require('../utils/receiptFormatter');
const receipt = await paymentService.generateReceipt(paymentId, userId);
const html = formatReceiptForEmail(receipt);
// Send via email service
```

#### Plain Text Format (Print)
```javascript
const { formatReceiptForPrint } = require('../utils/receiptFormatter');
const receipt = await paymentService.generateReceipt(paymentId, userId);
const text = formatReceiptForPrint(receipt);
// Print or display
```

### Receipt Components

Every receipt includes:
- Receipt number (unique identifier)
- Date and time
- Customer information
- Vehicle details
- Services performed
- Payment breakdown (subtotal, tax, total)
- Payment method and transaction ID
- Company information

---

## Refund Policies

### When Refunds Can Be Processed

- Payment status must be `COMPLETED`
- Only Admin/Manager can process refunds
- Cannot refund already refunded payments
- Refund amount cannot exceed payment amount

### Refund Types

#### Full Refund
```json
{
  "reason": "Service not completed"
}
```
Refunds entire payment amount.

#### Partial Refund
```json
{
  "amount": 50.00,
  "reason": "Partial service completed"
}
```
Refunds specified amount.

### Refund Processing

1. Validates payment eligibility
2. Processes refund via Stripe
3. Updates payment status to `REFUNDED`
4. Creates audit log entry
5. Cancels appointment (full refund only)
6. Sends notification to customer

### Refund Timeline

- Stripe processes refund immediately
- Customer sees credit in 5-10 business days
- Status updated in real-time via webhook

---

## Best Practices

### 1. Always Use Webhooks

Don't rely solely on API responses. Use webhooks for:
- Payment confirmations
- Failed payments
- Refund completions

### 2. Idempotency

All payment operations should be idempotent:
- Check for existing payments before creating
- Use Stripe's idempotency keys
- Handle duplicate webhook events

### 3. Error Recovery

- Log all payment operations
- Implement retry logic for failed webhooks
- Monitor payment status mismatches

### 4. Testing

- Use Stripe test mode in development
- Test all card scenarios (success, decline, authentication)
- Verify webhook handling
- Test refund flows

### 5. Monitoring

Monitor these metrics:
- Payment success rate
- Average transaction value
- Refund rate
- Webhook delivery failures
- API response times

---

## Troubleshooting

### Payment Intent Creation Fails

**Issue:** 404 Appointment not found
**Solution:** Verify appointment ID exists and belongs to user

**Issue:** 400 Payment already exists
**Solution:** Check if payment already created for this appointment

### Webhook Not Received

**Issue:** Webhook endpoint returns 400
**Solution:** Verify webhook secret is correct in `.env`

**Issue:** Webhook signature invalid
**Solution:** Ensure using raw body parser, not JSON parser

### Refund Fails

**Issue:** 400 Payment not completed
**Solution:** Can only refund completed payments

**Issue:** Stripe error
**Solution:** Check Stripe dashboard for payment status

---

## Support

For issues or questions:
- Email: support@towncarservice.com
- Documentation: https://docs.towncarservice.com
- Stripe Documentation: https://stripe.com/docs

---

## Version History

- **v1.0.0** (2025-10-30): Initial release
  - Payment intent creation
  - Payment confirmation
  - Receipt generation
  - Refund processing
  - Payment statistics
  - Webhook handling
