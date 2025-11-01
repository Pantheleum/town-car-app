/**
 * Stripe Service - Business Logic Wrapper
 *
 * This service provides high-level business logic for payment processing,
 * integrating Stripe operations with the application's business requirements.
 */

const stripeClient = require('./stripe');
const logger = require('../../config/logger');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

class StripeService {
  /**
   * Create a payment intent for an appointment
   * @param {Object} params - Payment parameters
   * @param {number} params.amount - Payment amount
   * @param {string} params.currency - Currency code
   * @param {string} params.userId - User ID
   * @param {string} params.appointmentId - Appointment ID
   * @param {string} params.description - Payment description
   * @returns {Promise<Object>} Payment intent with client secret
   */
  async createPaymentIntent({ amount, currency = 'usd', userId, appointmentId, description }) {
    try {
      // Validate amount
      if (!amount || amount <= 0) {
        throw new Error('Invalid payment amount');
      }

      // Get user details
      const user = await prisma.user.findUnique({
        where: { id: userId },
      });

      if (!user) {
        throw new Error('User not found');
      }

      // Create or retrieve Stripe customer
      let stripeCustomerId = user.stripeCustomerId;

      if (!stripeCustomerId) {
        const customer = await stripeClient.createCustomer({
          email: user.email,
          name: `${user.firstName} ${user.lastName}`,
          metadata: {
            userId: user.id,
          },
        });

        stripeCustomerId = customer.id;

        // Update user with Stripe customer ID
        await prisma.user.update({
          where: { id: userId },
          data: { stripeCustomerId },
        });
      }

      // Create payment intent
      const paymentIntent = await stripeClient.createPaymentIntent({
        amount,
        currency,
        customerId: stripeCustomerId,
        metadata: {
          userId,
          appointmentId,
          description: description || 'Car maintenance service',
        },
      });

      // Create payment record in database
      await prisma.payment.create({
        data: {
          appointmentId,
          userId,
          amount,
          currency,
          status: 'pending',
          paymentIntentId: paymentIntent.id,
          paymentMethod: 'stripe',
        },
      });

      logger.info(`Payment intent created for appointment ${appointmentId}`, {
        paymentIntentId: paymentIntent.id,
        amount,
      });

      return {
        clientSecret: paymentIntent.client_secret,
        paymentIntentId: paymentIntent.id,
        amount: paymentIntent.amount,
        currency: paymentIntent.currency,
      };
    } catch (error) {
      logger.error('Error creating payment intent:', error);
      throw error;
    }
  }

  /**
   * Confirm a payment
   * @param {string} paymentIntentId - Payment intent ID
   * @param {string} paymentMethodId - Payment method ID
   * @returns {Promise<Object>} Confirmed payment result
   */
  async confirmPayment(paymentIntentId, paymentMethodId) {
    try {
      const paymentIntent = await stripeClient.confirmPayment(paymentIntentId, paymentMethodId);

      // Update payment record
      await prisma.payment.update({
        where: { paymentIntentId },
        data: {
          status: paymentIntent.status,
          confirmedAt: new Date(),
        },
      });

      logger.info(`Payment confirmed: ${paymentIntentId}`);

      return {
        success: true,
        paymentIntent,
      };
    } catch (error) {
      logger.error('Error confirming payment:', error);

      // Update payment record with error
      await prisma.payment.update({
        where: { paymentIntentId },
        data: {
          status: 'failed',
          errorMessage: error.message,
        },
      });

      throw error;
    }
  }

  /**
   * Retrieve payment intent details
   * @param {string} paymentIntentId - Payment intent ID
   * @returns {Promise<Object>} Payment intent details
   */
  async retrievePaymentIntent(paymentIntentId) {
    try {
      const paymentIntent = await stripeClient.retrievePaymentIntent(paymentIntentId);

      return {
        id: paymentIntent.id,
        amount: paymentIntent.amount / 100,
        currency: paymentIntent.currency,
        status: paymentIntent.status,
        created: new Date(paymentIntent.created * 1000),
        metadata: paymentIntent.metadata,
      };
    } catch (error) {
      logger.error('Error retrieving payment intent:', error);
      throw error;
    }
  }

  /**
   * Process a refund
   * @param {string} appointmentId - Appointment ID
   * @param {number} amount - Refund amount (optional, full refund if not specified)
   * @param {string} reason - Refund reason
   * @returns {Promise<Object>} Refund result
   */
  async processRefund(appointmentId, amount = null, reason = 'requested_by_customer') {
    try {
      // Get payment record
      const payment = await prisma.payment.findFirst({
        where: {
          appointmentId,
          status: 'succeeded',
        },
      });

      if (!payment) {
        throw new Error('No successful payment found for this appointment');
      }

      // Process refund with Stripe
      const refund = await stripeClient.processRefund(
        payment.paymentIntentId,
        amount,
        reason
      );

      // Create refund record
      await prisma.refund.create({
        data: {
          paymentId: payment.id,
          amount: refund.amount / 100,
          currency: refund.currency,
          reason,
          status: refund.status,
          stripeRefundId: refund.id,
        },
      });

      // Update payment status
      await prisma.payment.update({
        where: { id: payment.id },
        data: {
          status: amount ? 'partially_refunded' : 'refunded',
          refundedAt: new Date(),
        },
      });

      logger.info(`Refund processed for appointment ${appointmentId}`, {
        refundId: refund.id,
        amount: refund.amount / 100,
      });

      return {
        success: true,
        refundId: refund.id,
        amount: refund.amount / 100,
        status: refund.status,
      };
    } catch (error) {
      logger.error('Error processing refund:', error);
      throw error;
    }
  }

  /**
   * Handle successful payment webhook
   * @param {Object} paymentIntent - Payment intent object from webhook
   * @returns {Promise<void>}
   */
  async handlePaymentSuccess(paymentIntent) {
    try {
      const { id, metadata } = paymentIntent;
      const { appointmentId, userId } = metadata;

      // Update payment status
      await prisma.payment.update({
        where: { paymentIntentId: id },
        data: {
          status: 'succeeded',
          paidAt: new Date(),
        },
      });

      // Update appointment status
      await prisma.appointment.update({
        where: { id: appointmentId },
        data: {
          paymentStatus: 'paid',
        },
      });

      logger.info(`Payment successful for appointment ${appointmentId}`);

      // TODO: Send confirmation email and push notification
      // This will be integrated with SendGrid and Firebase services
    } catch (error) {
      logger.error('Error handling payment success:', error);
      throw error;
    }
  }

  /**
   * Handle failed payment webhook
   * @param {Object} paymentIntent - Payment intent object from webhook
   * @returns {Promise<void>}
   */
  async handlePaymentFailure(paymentIntent) {
    try {
      const { id, metadata, last_payment_error } = paymentIntent;
      const { appointmentId } = metadata;

      // Update payment status
      await prisma.payment.update({
        where: { paymentIntentId: id },
        data: {
          status: 'failed',
          errorMessage: last_payment_error?.message || 'Payment failed',
        },
      });

      // Update appointment status
      await prisma.appointment.update({
        where: { id: appointmentId },
        data: {
          paymentStatus: 'failed',
        },
      });

      logger.warn(`Payment failed for appointment ${appointmentId}`, {
        error: last_payment_error?.message,
      });

      // TODO: Send failure notification
    } catch (error) {
      logger.error('Error handling payment failure:', error);
      throw error;
    }
  }

  /**
   * Get payment history for a user
   * @param {string} userId - User ID
   * @returns {Promise<Array>} Payment history
   */
  async getPaymentHistory(userId) {
    try {
      const payments = await prisma.payment.findMany({
        where: { userId },
        include: {
          appointment: {
            include: {
              service: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
      });

      return payments.map(payment => ({
        id: payment.id,
        amount: payment.amount,
        currency: payment.currency,
        status: payment.status,
        paymentMethod: payment.paymentMethod,
        createdAt: payment.createdAt,
        paidAt: payment.paidAt,
        service: payment.appointment?.service?.name,
        appointmentDate: payment.appointment?.scheduledAt,
      }));
    } catch (error) {
      logger.error('Error fetching payment history:', error);
      throw error;
    }
  }

  /**
   * Construct webhook event
   * @param {string|Buffer} payload - Request body
   * @param {string} signature - Stripe signature header
   * @returns {Object} Webhook event
   */
  constructWebhookEvent(payload, signature) {
    return stripeClient.constructWebhookEvent(payload, signature);
  }
}

module.exports = new StripeService();
