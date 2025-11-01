/**
 * Stripe Payment Integration - Client Configuration
 *
 * This module initializes and configures the Stripe client for payment processing.
 * Handles payment intents, refunds, and webhook events.
 */

const Stripe = require('stripe');
const logger = require('../../config/logger');

class StripeClient {
  constructor() {
    this.stripe = null;
    this.webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
    this.initialize();
  }

  /**
   * Initialize Stripe client with API key
   */
  initialize() {
    try {
      if (!process.env.STRIPE_SECRET_KEY) {
        throw new Error('STRIPE_SECRET_KEY is not defined in environment variables');
      }

      this.stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
        apiVersion: '2023-10-16',
        typescript: false,
      });

      logger.info('Stripe client initialized successfully');
    } catch (error) {
      logger.error('Failed to initialize Stripe client:', error);
      throw error;
    }
  }

  /**
   * Create a payment intent
   * @param {Object} params - Payment parameters
   * @param {number} params.amount - Amount in cents
   * @param {string} params.currency - Currency code (e.g., 'usd')
   * @param {Object} params.metadata - Additional metadata
   * @param {string} params.customerId - Stripe customer ID (optional)
   * @param {string} params.paymentMethod - Payment method ID (optional)
   * @returns {Promise<Object>} Payment intent object
   */
  async createPaymentIntent({ amount, currency = 'usd', metadata = {}, customerId, paymentMethod }) {
    try {
      const params = {
        amount: Math.round(amount * 100), // Convert to cents
        currency: currency.toLowerCase(),
        metadata,
        automatic_payment_methods: {
          enabled: true,
        },
      };

      if (customerId) {
        params.customer = customerId;
      }

      if (paymentMethod) {
        params.payment_method = paymentMethod;
        params.confirm = true;
      }

      const paymentIntent = await this.stripe.paymentIntents.create(params);

      logger.info(`Payment intent created: ${paymentIntent.id}`, { amount, currency });
      return paymentIntent;
    } catch (error) {
      logger.error('Error creating payment intent:', error);
      throw this.handleStripeError(error);
    }
  }

  /**
   * Confirm a payment intent
   * @param {string} paymentIntentId - Payment intent ID
   * @param {string} paymentMethod - Payment method ID
   * @returns {Promise<Object>} Confirmed payment intent
   */
  async confirmPayment(paymentIntentId, paymentMethod) {
    try {
      const paymentIntent = await this.stripe.paymentIntents.confirm(paymentIntentId, {
        payment_method: paymentMethod,
      });

      logger.info(`Payment intent confirmed: ${paymentIntentId}`);
      return paymentIntent;
    } catch (error) {
      logger.error('Error confirming payment:', error);
      throw this.handleStripeError(error);
    }
  }

  /**
   * Retrieve payment intent details
   * @param {string} paymentIntentId - Payment intent ID
   * @returns {Promise<Object>} Payment intent object
   */
  async retrievePaymentIntent(paymentIntentId) {
    try {
      const paymentIntent = await this.stripe.paymentIntents.retrieve(paymentIntentId);
      return paymentIntent;
    } catch (error) {
      logger.error('Error retrieving payment intent:', error);
      throw this.handleStripeError(error);
    }
  }

  /**
   * Process a refund for a payment
   * @param {string} paymentIntentId - Payment intent ID
   * @param {number} amount - Amount to refund (optional, full refund if not specified)
   * @param {string} reason - Reason for refund (optional)
   * @returns {Promise<Object>} Refund object
   */
  async processRefund(paymentIntentId, amount = null, reason = null) {
    try {
      const params = {
        payment_intent: paymentIntentId,
      };

      if (amount) {
        params.amount = Math.round(amount * 100); // Convert to cents
      }

      if (reason) {
        params.reason = reason;
      }

      const refund = await this.stripe.refunds.create(params);

      logger.info(`Refund processed: ${refund.id} for payment ${paymentIntentId}`, { amount });
      return refund;
    } catch (error) {
      logger.error('Error processing refund:', error);
      throw this.handleStripeError(error);
    }
  }

  /**
   * Create a Stripe customer
   * @param {Object} params - Customer parameters
   * @param {string} params.email - Customer email
   * @param {string} params.name - Customer name
   * @param {Object} params.metadata - Additional metadata
   * @returns {Promise<Object>} Customer object
   */
  async createCustomer({ email, name, metadata = {} }) {
    try {
      const customer = await this.stripe.customers.create({
        email,
        name,
        metadata,
      });

      logger.info(`Stripe customer created: ${customer.id}`);
      return customer;
    } catch (error) {
      logger.error('Error creating customer:', error);
      throw this.handleStripeError(error);
    }
  }

  /**
   * Retrieve a Stripe customer
   * @param {string} customerId - Customer ID
   * @returns {Promise<Object>} Customer object
   */
  async retrieveCustomer(customerId) {
    try {
      const customer = await this.stripe.customers.retrieve(customerId);
      return customer;
    } catch (error) {
      logger.error('Error retrieving customer:', error);
      throw this.handleStripeError(error);
    }
  }

  /**
   * Construct webhook event from payload and signature
   * @param {string|Buffer} payload - Request body
   * @param {string} signature - Stripe signature header
   * @returns {Object} Webhook event object
   */
  constructWebhookEvent(payload, signature) {
    try {
      if (!this.webhookSecret) {
        throw new Error('STRIPE_WEBHOOK_SECRET is not configured');
      }

      const event = this.stripe.webhooks.constructEvent(
        payload,
        signature,
        this.webhookSecret
      );

      logger.info(`Webhook event constructed: ${event.type}`);
      return event;
    } catch (error) {
      logger.error('Error constructing webhook event:', error);
      throw new Error(`Webhook Error: ${error.message}`);
    }
  }

  /**
   * Handle Stripe-specific errors
   * @param {Error} error - Original error
   * @returns {Error} Formatted error
   */
  handleStripeError(error) {
    if (error.type === 'StripeCardError') {
      // Card was declined
      return new Error(`Card declined: ${error.message}`);
    } else if (error.type === 'StripeInvalidRequestError') {
      // Invalid parameters
      return new Error(`Invalid request: ${error.message}`);
    } else if (error.type === 'StripeAPIError') {
      // Stripe API error
      return new Error(`Stripe API error: ${error.message}`);
    } else if (error.type === 'StripeConnectionError') {
      // Network error
      return new Error(`Network error: ${error.message}`);
    } else if (error.type === 'StripeAuthenticationError') {
      // Authentication error
      return new Error(`Authentication error: ${error.message}`);
    } else {
      // Generic error
      return new Error(`Payment processing error: ${error.message}`);
    }
  }

  /**
   * Get Stripe client instance
   * @returns {Stripe} Stripe client
   */
  getClient() {
    return this.stripe;
  }
}

// Export singleton instance
module.exports = new StripeClient();
