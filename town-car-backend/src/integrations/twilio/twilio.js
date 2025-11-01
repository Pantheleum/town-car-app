/**
 * Twilio Client Configuration
 *
 * Initializes Twilio client for SMS and WhatsApp messaging.
 */

const twilio = require('twilio');
const logger = require('../../config/logger');

class TwilioClient {
  constructor() {
    this.client = null;
    this.phoneNumber = null;
    this.initialize();
  }

  /**
   * Initialize Twilio client
   */
  initialize() {
    try {
      const accountSid = process.env.TWILIO_ACCOUNT_SID;
      const authToken = process.env.TWILIO_AUTH_TOKEN;
      this.phoneNumber = process.env.TWILIO_PHONE_NUMBER;

      if (!accountSid || !authToken) {
        logger.warn('Twilio credentials not configured. SMS features will be disabled.');
        return;
      }

      if (!this.phoneNumber) {
        logger.warn('TWILIO_PHONE_NUMBER not configured. SMS features will be limited.');
      }

      this.client = twilio(accountSid, authToken);

      logger.info('Twilio client initialized successfully', {
        phoneNumber: this.phoneNumber,
      });
    } catch (error) {
      logger.error('Failed to initialize Twilio client:', error);
      this.client = null;
    }
  }

  /**
   * Send SMS message
   * @param {string} to - Recipient phone number (E.164 format: +1234567890)
   * @param {string} body - Message body
   * @param {Object} options - Additional options
   * @returns {Promise<Object>} Message response
   */
  async sendSMS(to, body, options = {}) {
    try {
      if (!this.client) {
        throw new Error('Twilio client not initialized');
      }

      if (!this.phoneNumber) {
        throw new Error('Twilio phone number not configured');
      }

      const messageOptions = {
        body,
        from: options.from || this.phoneNumber,
        to,
      };

      // Add media URL if provided
      if (options.mediaUrl) {
        messageOptions.mediaUrl = Array.isArray(options.mediaUrl)
          ? options.mediaUrl
          : [options.mediaUrl];
      }

      // Add status callback if provided
      if (options.statusCallback) {
        messageOptions.statusCallback = options.statusCallback;
      }

      const message = await this.client.messages.create(messageOptions);

      logger.info('SMS sent successfully', {
        sid: message.sid,
        to,
        status: message.status,
      });

      return {
        sid: message.sid,
        status: message.status,
        to: message.to,
        from: message.from,
        body: message.body,
        dateSent: message.dateSent,
      };
    } catch (error) {
      logger.error('Error sending SMS:', error);
      throw this.handleTwilioError(error);
    }
  }

  /**
   * Send WhatsApp message
   * @param {string} to - Recipient WhatsApp number (format: whatsapp:+1234567890)
   * @param {string} body - Message body
   * @param {Object} options - Additional options
   * @returns {Promise<Object>} Message response
   */
  async sendWhatsApp(to, body, options = {}) {
    try {
      if (!this.client) {
        throw new Error('Twilio client not initialized');
      }

      // Ensure WhatsApp format
      const whatsappTo = to.startsWith('whatsapp:') ? to : `whatsapp:${to}`;
      const whatsappFrom = `whatsapp:${this.phoneNumber}`;

      const messageOptions = {
        body,
        from: whatsappFrom,
        to: whatsappTo,
      };

      // Add media URL if provided
      if (options.mediaUrl) {
        messageOptions.mediaUrl = Array.isArray(options.mediaUrl)
          ? options.mediaUrl
          : [options.mediaUrl];
      }

      const message = await this.client.messages.create(messageOptions);

      logger.info('WhatsApp message sent successfully', {
        sid: message.sid,
        to: whatsappTo,
      });

      return {
        sid: message.sid,
        status: message.status,
        to: message.to,
        from: message.from,
        body: message.body,
      };
    } catch (error) {
      logger.error('Error sending WhatsApp message:', error);
      throw this.handleTwilioError(error);
    }
  }

  /**
   * Get message status
   * @param {string} messageSid - Message SID
   * @returns {Promise<Object>} Message status
   */
  async getMessageStatus(messageSid) {
    try {
      if (!this.client) {
        throw new Error('Twilio client not initialized');
      }

      const message = await this.client.messages(messageSid).fetch();

      return {
        sid: message.sid,
        status: message.status,
        to: message.to,
        from: message.from,
        body: message.body,
        errorCode: message.errorCode,
        errorMessage: message.errorMessage,
        dateSent: message.dateSent,
        dateUpdated: message.dateUpdated,
      };
    } catch (error) {
      logger.error('Error fetching message status:', error);
      throw this.handleTwilioError(error);
    }
  }

  /**
   * Verify phone number (Twilio Verify API)
   * Note: Requires Twilio Verify service to be set up
   * @param {string} phoneNumber - Phone number to verify
   * @param {string} channel - Verification channel (sms, call, email)
   * @returns {Promise<Object>} Verification response
   */
  async sendVerificationCode(phoneNumber, channel = 'sms') {
    try {
      if (!this.client) {
        throw new Error('Twilio client not initialized');
      }

      const verifyServiceSid = process.env.TWILIO_VERIFY_SERVICE_SID;
      if (!verifyServiceSid) {
        throw new Error('Twilio Verify Service SID not configured');
      }

      const verification = await this.client.verify
        .services(verifyServiceSid)
        .verifications
        .create({
          to: phoneNumber,
          channel,
        });

      logger.info('Verification code sent', {
        to: phoneNumber,
        status: verification.status,
      });

      return {
        status: verification.status,
        to: verification.to,
        channel: verification.channel,
      };
    } catch (error) {
      logger.error('Error sending verification code:', error);
      throw this.handleTwilioError(error);
    }
  }

  /**
   * Check verification code
   * @param {string} phoneNumber - Phone number
   * @param {string} code - Verification code
   * @returns {Promise<Object>} Verification check response
   */
  async checkVerificationCode(phoneNumber, code) {
    try {
      if (!this.client) {
        throw new Error('Twilio client not initialized');
      }

      const verifyServiceSid = process.env.TWILIO_VERIFY_SERVICE_SID;
      if (!verifyServiceSid) {
        throw new Error('Twilio Verify Service SID not configured');
      }

      const verificationCheck = await this.client.verify
        .services(verifyServiceSid)
        .verificationChecks
        .create({
          to: phoneNumber,
          code,
        });

      logger.info('Verification code checked', {
        to: phoneNumber,
        status: verificationCheck.status,
      });

      return {
        status: verificationCheck.status,
        valid: verificationCheck.status === 'approved',
        to: verificationCheck.to,
      };
    } catch (error) {
      logger.error('Error checking verification code:', error);
      throw this.handleTwilioError(error);
    }
  }

  /**
   * Get account balance and usage
   * @returns {Promise<Object>} Account information
   */
  async getAccountInfo() {
    try {
      if (!this.client) {
        throw new Error('Twilio client not initialized');
      }

      const account = await this.client.api.accounts(process.env.TWILIO_ACCOUNT_SID).fetch();

      return {
        sid: account.sid,
        friendlyName: account.friendlyName,
        status: account.status,
        type: account.type,
      };
    } catch (error) {
      logger.error('Error fetching account info:', error);
      throw this.handleTwilioError(error);
    }
  }

  /**
   * Handle Twilio-specific errors
   * @param {Error} error - Original error
   * @returns {Error} Formatted error
   */
  handleTwilioError(error) {
    if (error.code === 21211) {
      return new Error('Invalid phone number format');
    } else if (error.code === 21408) {
      return new Error('Permission denied - check account permissions');
    } else if (error.code === 21610) {
      return new Error('Phone number is unsubscribed from receiving messages');
    } else if (error.code === 20003) {
      return new Error('Authentication error - check Twilio credentials');
    } else if (error.code === 20404) {
      return new Error('Resource not found');
    } else if (error.code === 21614) {
      return new Error('Invalid mobile number');
    } else {
      return new Error(`Twilio error: ${error.message}`);
    }
  }

  /**
   * Check if Twilio is initialized
   * @returns {boolean}
   */
  isInitialized() {
    return this.client !== null;
  }

  /**
   * Get Twilio client instance
   * @returns {twilio.Twilio}
   */
  getClient() {
    if (!this.client) {
      throw new Error('Twilio client not initialized');
    }
    return this.client;
  }
}

// Export singleton instance
module.exports = new TwilioClient();
