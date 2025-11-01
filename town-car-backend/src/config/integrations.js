/**
 * Centralized Integration Configuration
 *
 * Single source of truth for all third-party integration settings.
 * Validates environment variables and provides configuration objects.
 */

const logger = require('./logger');

class IntegrationConfig {
  constructor() {
    this.config = {
      stripe: {
        apiKey: process.env.STRIPE_SECRET_KEY,
        publishableKey: process.env.STRIPE_PUBLISHABLE_KEY,
        webhookSecret: process.env.STRIPE_WEBHOOK_SECRET,
        currency: 'usd',
        enabled: !!process.env.STRIPE_SECRET_KEY,
      },

      firebase: {
        serviceAccountPath: process.env.FIREBASE_SERVICE_ACCOUNT_PATH,
        databaseURL: process.env.FIREBASE_DATABASE_URL,
        storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
        projectId: process.env.FIREBASE_PROJECT_ID,
        privateKey: process.env.FIREBASE_PRIVATE_KEY,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        enabled: !!(process.env.FIREBASE_SERVICE_ACCOUNT_PATH || process.env.FIREBASE_PROJECT_ID),
      },

      twilio: {
        accountSid: process.env.TWILIO_ACCOUNT_SID,
        authToken: process.env.TWILIO_AUTH_TOKEN,
        phoneNumber: process.env.TWILIO_PHONE_NUMBER,
        verifyServiceSid: process.env.TWILIO_VERIFY_SERVICE_SID,
        enabled: !!(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN),
      },

      sendgrid: {
        apiKey: process.env.SENDGRID_API_KEY,
        fromEmail: process.env.SENDGRID_FROM_EMAIL || 'noreply@towncar.com',
        fromName: process.env.SENDGRID_FROM_NAME || 'Town Car',
        enabled: !!process.env.SENDGRID_API_KEY,
      },

      aws: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
        region: process.env.AWS_REGION || 'us-east-1',
        s3Bucket: process.env.AWS_S3_BUCKET,
        enabled: !!(process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY),
      },

      app: {
        frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',
        mobileAppScheme: process.env.MOBILE_APP_SCHEME || 'towncar://',
        environment: process.env.NODE_ENV || 'development',
      },
    };

    this.validateConfig();
  }

  /**
   * Validate configuration and log warnings for missing services
   */
  validateConfig() {
    const warnings = [];
    const errors = [];

    // Critical services (should be configured in production)
    if (!this.config.stripe.enabled && process.env.NODE_ENV === 'production') {
      warnings.push('Stripe is not configured - payment processing will be disabled');
    }

    // Important services (should be configured for full functionality)
    if (!this.config.firebase.enabled) {
      warnings.push('Firebase is not configured - push notifications will be disabled');
    }

    if (!this.config.twilio.enabled) {
      warnings.push('Twilio is not configured - SMS notifications will be disabled');
    }

    if (!this.config.sendgrid.enabled) {
      warnings.push('SendGrid is not configured - email notifications will be disabled');
    }

    if (!this.config.aws.enabled) {
      warnings.push('AWS S3 is not configured - file storage will use local filesystem');
    }

    // Log warnings
    warnings.forEach(warning => logger.warn(`Integration Config: ${warning}`));

    // Log errors (if any)
    errors.forEach(error => logger.error(`Integration Config: ${error}`));

    // Log enabled services
    const enabledServices = Object.entries(this.config)
      .filter(([key, value]) => value.enabled !== undefined)
      .filter(([_, value]) => value.enabled)
      .map(([key]) => key);

    logger.info('Integration services enabled:', { services: enabledServices });

    return { warnings, errors };
  }

  /**
   * Get configuration for specific integration
   * @param {string} integration - Integration name
   * @returns {Object} Integration configuration
   */
  get(integration) {
    if (!this.config[integration]) {
      throw new Error(`Unknown integration: ${integration}`);
    }
    return this.config[integration];
  }

  /**
   * Get all configuration
   * @returns {Object} All integration configuration
   */
  getAll() {
    return this.config;
  }

  /**
   * Check if integration is enabled
   * @param {string} integration - Integration name
   * @returns {boolean}
   */
  isEnabled(integration) {
    return this.config[integration]?.enabled || false;
  }

  /**
   * Get enabled integrations
   * @returns {Array<string>} List of enabled integration names
   */
  getEnabledIntegrations() {
    return Object.entries(this.config)
      .filter(([_, value]) => value.enabled)
      .map(([key]) => key);
  }

  /**
   * Get disabled integrations
   * @returns {Array<string>} List of disabled integration names
   */
  getDisabledIntegrations() {
    return Object.entries(this.config)
      .filter(([_, value]) => value.enabled === false)
      .map(([key]) => key);
  }

  /**
   * Get health status of all integrations
   * @returns {Object} Health status
   */
  getHealthStatus() {
    return {
      stripe: {
        enabled: this.config.stripe.enabled,
        configured: !!(this.config.stripe.apiKey && this.config.stripe.webhookSecret),
      },
      firebase: {
        enabled: this.config.firebase.enabled,
        configured: !!(this.config.firebase.serviceAccountPath || this.config.firebase.projectId),
      },
      twilio: {
        enabled: this.config.twilio.enabled,
        configured: !!(this.config.twilio.accountSid && this.config.twilio.authToken && this.config.twilio.phoneNumber),
      },
      sendgrid: {
        enabled: this.config.sendgrid.enabled,
        configured: !!(this.config.sendgrid.apiKey && this.config.sendgrid.fromEmail),
      },
      aws: {
        enabled: this.config.aws.enabled,
        configured: !!(this.config.aws.accessKeyId && this.config.aws.secretAccessKey && this.config.aws.s3Bucket),
      },
    };
  }

  /**
   * Export safe configuration (without secrets)
   * @returns {Object} Safe configuration for client
   */
  getSafeConfig() {
    return {
      stripe: {
        publishableKey: this.config.stripe.publishableKey,
        currency: this.config.stripe.currency,
        enabled: this.config.stripe.enabled,
      },
      features: {
        payments: this.config.stripe.enabled,
        pushNotifications: this.config.firebase.enabled,
        smsNotifications: this.config.twilio.enabled,
        emailNotifications: this.config.sendgrid.enabled,
        fileUpload: this.config.aws.enabled || true, // Fallback to local storage
      },
      app: {
        frontendUrl: this.config.app.frontendUrl,
        environment: this.config.app.environment,
      },
    };
  }
}

// Export singleton instance
module.exports = new IntegrationConfig();
