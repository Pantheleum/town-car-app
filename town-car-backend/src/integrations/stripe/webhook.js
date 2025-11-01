/**
 * Stripe Webhook Handler
 *
 * Handles incoming webhook events from Stripe for payment processing.
 * Verifies webhook signatures and processes various payment events.
 */

const express = require('express');
const stripeService = require('./stripeService');
const logger = require('../../config/logger');

const router = express.Router();

/**
 * Stripe webhook endpoint
 * Note: This route requires raw body parsing, which should be configured in app.js
 */
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const signature = req.headers['stripe-signature'];

  try {
    // Construct and verify webhook event
    const event = stripeService.constructWebhookEvent(req.body, signature);

    logger.info(`Received Stripe webhook: ${event.type}`, {
      eventId: event.id,
    });

    // Handle the event based on type
    switch (event.type) {
      case 'payment_intent.succeeded':
        await handlePaymentIntentSucceeded(event.data.object);
        break;

      case 'payment_intent.payment_failed':
        await handlePaymentIntentFailed(event.data.object);
        break;

      case 'payment_intent.canceled':
        await handlePaymentIntentCanceled(event.data.object);
        break;

      case 'charge.refunded':
        await handleChargeRefunded(event.data.object);
        break;

      case 'charge.dispute.created':
        await handleDisputeCreated(event.data.object);
        break;

      case 'customer.created':
        await handleCustomerCreated(event.data.object);
        break;

      case 'customer.updated':
        await handleCustomerUpdated(event.data.object);
        break;

      default:
        logger.info(`Unhandled webhook event type: ${event.type}`);
    }

    // Return a 200 response to acknowledge receipt of the event
    res.json({ received: true, eventType: event.type });
  } catch (error) {
    logger.error('Webhook error:', error);
    res.status(400).json({
      error: 'Webhook handler failed',
      message: error.message,
    });
  }
});

/**
 * Handle successful payment intent
 * @param {Object} paymentIntent - Payment intent object
 */
async function handlePaymentIntentSucceeded(paymentIntent) {
  try {
    logger.info(`Payment intent succeeded: ${paymentIntent.id}`, {
      amount: paymentIntent.amount / 100,
      currency: paymentIntent.currency,
    });

    await stripeService.handlePaymentSuccess(paymentIntent);

    // TODO: Trigger additional actions
    // - Send payment confirmation email
    // - Send push notification
    // - Update analytics
  } catch (error) {
    logger.error('Error handling payment_intent.succeeded:', error);
    throw error;
  }
}

/**
 * Handle failed payment intent
 * @param {Object} paymentIntent - Payment intent object
 */
async function handlePaymentIntentFailed(paymentIntent) {
  try {
    logger.warn(`Payment intent failed: ${paymentIntent.id}`, {
      error: paymentIntent.last_payment_error?.message,
    });

    await stripeService.handlePaymentFailure(paymentIntent);

    // TODO: Trigger additional actions
    // - Send payment failure notification
    // - Suggest alternative payment methods
  } catch (error) {
    logger.error('Error handling payment_intent.payment_failed:', error);
    throw error;
  }
}

/**
 * Handle canceled payment intent
 * @param {Object} paymentIntent - Payment intent object
 */
async function handlePaymentIntentCanceled(paymentIntent) {
  try {
    logger.info(`Payment intent canceled: ${paymentIntent.id}`);

    const { PrismaClient } = require('@prisma/client');
    const prisma = new PrismaClient();

    // Update payment status
    await prisma.payment.update({
      where: { paymentIntentId: paymentIntent.id },
      data: {
        status: 'canceled',
        canceledAt: new Date(),
      },
    });

    // Update appointment status if applicable
    if (paymentIntent.metadata.appointmentId) {
      await prisma.appointment.update({
        where: { id: paymentIntent.metadata.appointmentId },
        data: {
          paymentStatus: 'canceled',
        },
      });
    }
  } catch (error) {
    logger.error('Error handling payment_intent.canceled:', error);
    throw error;
  }
}

/**
 * Handle charge refund
 * @param {Object} charge - Charge object
 */
async function handleChargeRefunded(charge) {
  try {
    logger.info(`Charge refunded: ${charge.id}`, {
      amount: charge.amount_refunded / 100,
      refunded: charge.refunded,
    });

    const { PrismaClient } = require('@prisma/client');
    const prisma = new PrismaClient();

    // Find payment by payment intent
    const payment = await prisma.payment.findFirst({
      where: { paymentIntentId: charge.payment_intent },
    });

    if (payment) {
      // Update payment status
      await prisma.payment.update({
        where: { id: payment.id },
        data: {
          status: charge.refunded ? 'refunded' : 'partially_refunded',
          refundedAt: new Date(),
        },
      });

      // TODO: Send refund confirmation email
    }
  } catch (error) {
    logger.error('Error handling charge.refunded:', error);
    throw error;
  }
}

/**
 * Handle dispute created
 * @param {Object} dispute - Dispute object
 */
async function handleDisputeCreated(dispute) {
  try {
    logger.warn(`Dispute created: ${dispute.id}`, {
      amount: dispute.amount / 100,
      reason: dispute.reason,
      status: dispute.status,
    });

    // TODO: Implement dispute handling logic
    // - Notify admin
    // - Update payment status
    // - Collect evidence if needed
  } catch (error) {
    logger.error('Error handling charge.dispute.created:', error);
    throw error;
  }
}

/**
 * Handle customer creation
 * @param {Object} customer - Customer object
 */
async function handleCustomerCreated(customer) {
  try {
    logger.info(`Customer created: ${customer.id}`, {
      email: customer.email,
    });

    // Customer is already created in our database through stripeService
    // This is just for logging and monitoring
  } catch (error) {
    logger.error('Error handling customer.created:', error);
    throw error;
  }
}

/**
 * Handle customer update
 * @param {Object} customer - Customer object
 */
async function handleCustomerUpdated(customer) {
  try {
    logger.info(`Customer updated: ${customer.id}`);

    const { PrismaClient } = require('@prisma/client');
    const prisma = new PrismaClient();

    // Update user information if needed
    const user = await prisma.user.findFirst({
      where: { stripeCustomerId: customer.id },
    });

    if (user && customer.email !== user.email) {
      await prisma.user.update({
        where: { id: user.id },
        data: { email: customer.email },
      });
    }
  } catch (error) {
    logger.error('Error handling customer.updated:', error);
    throw error;
  }
}

/**
 * Test webhook endpoint (for development only)
 */
router.post('/webhook/test', express.json(), async (req, res) => {
  try {
    if (process.env.NODE_ENV === 'production') {
      return res.status(403).json({ error: 'Test endpoint not available in production' });
    }

    const { eventType, data } = req.body;

    logger.info(`Test webhook received: ${eventType}`);

    // Simulate webhook event handling
    switch (eventType) {
      case 'payment_intent.succeeded':
        await handlePaymentIntentSucceeded(data);
        break;
      case 'payment_intent.payment_failed':
        await handlePaymentIntentFailed(data);
        break;
      default:
        logger.info(`Unhandled test event: ${eventType}`);
    }

    res.json({ success: true, message: 'Test webhook processed' });
  } catch (error) {
    logger.error('Test webhook error:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
