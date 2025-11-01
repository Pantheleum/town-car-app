/**
 * SendGrid Email Client Configuration
 *
 * Initializes and configures SendGrid client for email operations.
 */

const sgMail = require('@sendgrid/mail');
const logger = require('../../config/logger');

class SendGridClient {
  constructor() {
    this.initialized = false;
    this.fromEmail = null;
    this.fromName = null;
    this.initialize();
  }

  /**
   * Initialize SendGrid client
   */
  initialize() {
    try {
      const apiKey = process.env.SENDGRID_API_KEY;
      this.fromEmail = process.env.SENDGRID_FROM_EMAIL;
      this.fromName = process.env.SENDGRID_FROM_NAME || 'Town Car';

      if (!apiKey) {
        logger.warn('SENDGRID_API_KEY not configured. Email features will be disabled.');
        return;
      }

      if (!this.fromEmail) {
        logger.warn('SENDGRID_FROM_EMAIL not configured. Email features will be limited.');
        return;
      }

      sgMail.setApiKey(apiKey);
      this.initialized = true;

      logger.info('SendGrid client initialized successfully', {
        fromEmail: this.fromEmail,
        fromName: this.fromName,
      });
    } catch (error) {
      logger.error('Failed to initialize SendGrid client:', error);
      this.initialized = false;
    }
  }

  /**
   * Send single email
   * @param {Object} params - Email parameters
   * @param {string} params.to - Recipient email
   * @param {string} params.subject - Email subject
   * @param {string} params.text - Plain text content
   * @param {string} params.html - HTML content
   * @param {string} params.from - Sender email (optional)
   * @param {Array} params.attachments - Attachments (optional)
   * @returns {Promise<Object>} Send result
   */
  async sendEmail({ to, subject, text, html, from = null, attachments = [] }) {
    try {
      if (!this.initialized) {
        throw new Error('SendGrid client not initialized');
      }

      const msg = {
        to,
        from: from || {
          email: this.fromEmail,
          name: this.fromName,
        },
        subject,
        text,
        html,
      };

      if (attachments && attachments.length > 0) {
        msg.attachments = attachments;
      }

      const [response] = await sgMail.send(msg);

      logger.info('Email sent successfully', {
        to,
        subject,
        statusCode: response.statusCode,
      });

      return {
        success: true,
        messageId: response.headers['x-message-id'],
        statusCode: response.statusCode,
      };
    } catch (error) {
      logger.error('Error sending email:', error);
      throw this.handleSendGridError(error);
    }
  }

  /**
   * Send email with template
   * @param {Object} params - Email parameters
   * @param {string} params.to - Recipient email
   * @param {string} params.templateId - SendGrid template ID
   * @param {Object} params.dynamicTemplateData - Template variables
   * @param {string} params.from - Sender email (optional)
   * @returns {Promise<Object>} Send result
   */
  async sendTemplateEmail({ to, templateId, dynamicTemplateData, from = null }) {
    try {
      if (!this.initialized) {
        throw new Error('SendGrid client not initialized');
      }

      const msg = {
        to,
        from: from || {
          email: this.fromEmail,
          name: this.fromName,
        },
        templateId,
        dynamicTemplateData,
      };

      const [response] = await sgMail.send(msg);

      logger.info('Template email sent successfully', {
        to,
        templateId,
        statusCode: response.statusCode,
      });

      return {
        success: true,
        messageId: response.headers['x-message-id'],
        statusCode: response.statusCode,
      };
    } catch (error) {
      logger.error('Error sending template email:', error);
      throw this.handleSendGridError(error);
    }
  }

  /**
   * Send bulk emails (up to 1000 recipients)
   * @param {Array<Object>} emails - Array of email objects
   * @returns {Promise<Object>} Bulk send result
   */
  async sendBulkEmails(emails) {
    try {
      if (!this.initialized) {
        throw new Error('SendGrid client not initialized');
      }

      const messages = emails.map(email => ({
        to: email.to,
        from: email.from || {
          email: this.fromEmail,
          name: this.fromName,
        },
        subject: email.subject,
        text: email.text,
        html: email.html,
        templateId: email.templateId,
        dynamicTemplateData: email.dynamicTemplateData,
      }));

      const response = await sgMail.send(messages);

      logger.info('Bulk emails sent successfully', {
        count: emails.length,
      });

      return {
        success: true,
        count: emails.length,
      };
    } catch (error) {
      logger.error('Error sending bulk emails:', error);
      throw this.handleSendGridError(error);
    }
  }

  /**
   * Send email with CC and BCC
   * @param {Object} params - Email parameters
   * @returns {Promise<Object>} Send result
   */
  async sendEmailWithCC({ to, cc = [], bcc = [], subject, text, html }) {
    try {
      if (!this.initialized) {
        throw new Error('SendGrid client not initialized');
      }

      const msg = {
        to,
        from: {
          email: this.fromEmail,
          name: this.fromName,
        },
        subject,
        text,
        html,
      };

      if (cc.length > 0) {
        msg.cc = cc;
      }

      if (bcc.length > 0) {
        msg.bcc = bcc;
      }

      const [response] = await sgMail.send(msg);

      logger.info('Email with CC/BCC sent successfully', {
        to,
        cc: cc.length,
        bcc: bcc.length,
      });

      return {
        success: true,
        messageId: response.headers['x-message-id'],
      };
    } catch (error) {
      logger.error('Error sending email with CC/BCC:', error);
      throw this.handleSendGridError(error);
    }
  }

  /**
   * Handle SendGrid-specific errors
   * @param {Error} error - Original error
   * @returns {Error} Formatted error
   */
  handleSendGridError(error) {
    if (error.code === 401) {
      return new Error('SendGrid authentication failed. Check API key.');
    } else if (error.code === 403) {
      return new Error('SendGrid permission denied. Check account permissions.');
    } else if (error.code === 413) {
      return new Error('Email payload too large.');
    } else if (error.code === 429) {
      return new Error('SendGrid rate limit exceeded. Try again later.');
    } else if (error.code === 500) {
      return new Error('SendGrid server error. Try again later.');
    } else if (error.response) {
      return new Error(`SendGrid error: ${error.response.body.errors[0].message}`);
    } else {
      return new Error(`Email error: ${error.message}`);
    }
  }

  /**
   * Check if SendGrid is initialized
   * @returns {boolean}
   */
  isInitialized() {
    return this.initialized;
  }

  /**
   * Get SendGrid client instance
   * @returns {sgMail}
   */
  getClient() {
    if (!this.initialized) {
      throw new Error('SendGrid client not initialized');
    }
    return sgMail;
  }
}

// Export singleton instance
module.exports = new SendGridClient();
