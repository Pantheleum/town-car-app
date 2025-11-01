/**
 * Twilio Service - Business Logic Wrapper
 *
 * High-level service for SMS operations integrated with application business logic.
 */

const twilioClient = require('./twilio');
const smsTemplates = require('./smsTemplates');
const logger = require('../../config/logger');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

class TwilioService {
  /**
   * Send SMS message
   * @param {string} to - Recipient phone number
   * @param {string} message - Message body
   * @param {Object} options - Additional options
   * @returns {Promise<Object>} Message result
   */
  async sendSMS(to, message, options = {}) {
    try {
      if (!twilioClient.isInitialized()) {
        logger.warn('Twilio not initialized. SMS not sent.');
        return null;
      }

      // Validate phone number format (basic validation)
      if (!this.isValidPhoneNumber(to)) {
        throw new Error('Invalid phone number format. Use E.164 format: +1234567890');
      }

      const result = await twilioClient.sendSMS(to, message, options);

      // Log SMS in database
      await this.logSMS(to, message, 'sent', result.sid);

      return result;
    } catch (error) {
      logger.error('Error sending SMS:', error);

      // Log failed SMS
      await this.logSMS(to, message, 'failed', null, error.message);

      throw error;
    }
  }

  /**
   * Send appointment confirmation SMS
   * @param {Object} appointment - Appointment details with user and service
   * @returns {Promise<Object>} Message result
   */
  async sendAppointmentConfirmation(appointment) {
    try {
      const user = appointment.user || await prisma.user.findUnique({
        where: { id: appointment.userId },
      });

      const appointmentWithService = appointment.service
        ? appointment
        : await prisma.appointment.findUnique({
            where: { id: appointment.id },
            include: { service: true },
          });

      if (!user.phoneNumber) {
        logger.warn('User has no phone number. SMS not sent.', { userId: user.id });
        return null;
      }

      const message = smsTemplates.appointmentConfirmation(appointmentWithService, user);

      return await this.sendSMS(user.phoneNumber, message, {
        metadata: {
          type: 'appointment_confirmation',
          appointmentId: appointment.id,
        },
      });
    } catch (error) {
      logger.error('Error sending appointment confirmation SMS:', error);
      throw error;
    }
  }

  /**
   * Send appointment reminder SMS
   * @param {Object} appointment - Appointment details
   * @param {string} reminderType - Type of reminder (24h or 2h)
   * @returns {Promise<Object>} Message result
   */
  async sendAppointmentReminder(appointment, reminderType = '24h') {
    try {
      const user = appointment.user || await prisma.user.findUnique({
        where: { id: appointment.userId },
      });

      const appointmentWithService = appointment.service
        ? appointment
        : await prisma.appointment.findUnique({
            where: { id: appointment.id },
            include: { service: true },
          });

      if (!user.phoneNumber) {
        logger.warn('User has no phone number. SMS not sent.', { userId: user.id });
        return null;
      }

      const message = reminderType === '2h'
        ? smsTemplates.appointmentReminderShort(appointmentWithService, user)
        : smsTemplates.appointmentReminder(appointmentWithService, user);

      return await this.sendSMS(user.phoneNumber, message, {
        metadata: {
          type: 'appointment_reminder',
          appointmentId: appointment.id,
          reminderType,
        },
      });
    } catch (error) {
      logger.error('Error sending appointment reminder SMS:', error);
      throw error;
    }
  }

  /**
   * Send appointment status update SMS
   * @param {Object} appointment - Appointment details
   * @param {string} status - New status
   * @returns {Promise<Object>} Message result
   */
  async sendAppointmentStatusUpdate(appointment, status) {
    try {
      const user = appointment.user || await prisma.user.findUnique({
        where: { id: appointment.userId },
      });

      if (!user.phoneNumber) {
        return null;
      }

      let message;

      switch (status) {
        case 'in_progress':
          message = smsTemplates.serviceInProgress(appointment, user);
          break;
        case 'completed':
          message = smsTemplates.serviceCompleted(appointment, user);
          break;
        case 'cancelled':
          message = smsTemplates.appointmentCancelled(appointment, user);
          break;
        case 'ready_for_pickup':
          message = smsTemplates.vehicleReadyForPickup(appointment, user);
          break;
        default:
          logger.warn('Unknown appointment status for SMS', { status });
          return null;
      }

      return await this.sendSMS(user.phoneNumber, message, {
        metadata: {
          type: 'appointment_status_update',
          appointmentId: appointment.id,
          status,
        },
      });
    } catch (error) {
      logger.error('Error sending appointment status update SMS:', error);
      throw error;
    }
  }

  /**
   * Send payment confirmation SMS
   * @param {Object} payment - Payment details
   * @returns {Promise<Object>} Message result
   */
  async sendPaymentConfirmation(payment) {
    try {
      const user = payment.user || await prisma.user.findUnique({
        where: { id: payment.userId },
      });

      if (!user.phoneNumber) {
        return null;
      }

      const message = smsTemplates.paymentConfirmation(payment, user);

      return await this.sendSMS(user.phoneNumber, message, {
        metadata: {
          type: 'payment_confirmation',
          paymentId: payment.id,
        },
      });
    } catch (error) {
      logger.error('Error sending payment confirmation SMS:', error);
      throw error;
    }
  }

  /**
   * Send OTP verification code
   * @param {string} phoneNumber - Phone number
   * @param {string} code - Verification code
   * @returns {Promise<Object>} Message result
   */
  async sendOTP(phoneNumber, code) {
    try {
      if (!this.isValidPhoneNumber(phoneNumber)) {
        throw new Error('Invalid phone number format');
      }

      const message = smsTemplates.verificationCode(code, 10);

      return await this.sendSMS(phoneNumber, message, {
        metadata: {
          type: 'otp_verification',
          code,
        },
      });
    } catch (error) {
      logger.error('Error sending OTP SMS:', error);
      throw error;
    }
  }

  /**
   * Verify OTP code using Twilio Verify API
   * @param {string} phoneNumber - Phone number
   * @param {string} code - Verification code
   * @returns {Promise<Object>} Verification result
   */
  async verifyOTP(phoneNumber, code) {
    try {
      if (!twilioClient.isInitialized()) {
        throw new Error('Twilio not initialized');
      }

      const result = await twilioClient.checkVerificationCode(phoneNumber, code);

      return {
        valid: result.valid,
        status: result.status,
      };
    } catch (error) {
      logger.error('Error verifying OTP:', error);
      throw error;
    }
  }

  /**
   * Send welcome SMS to new user
   * @param {Object} user - User details
   * @returns {Promise<Object>} Message result
   */
  async sendWelcomeSMS(user) {
    try {
      if (!user.phoneNumber) {
        return null;
      }

      const message = smsTemplates.welcomeMessage(user);

      return await this.sendSMS(user.phoneNumber, message, {
        metadata: {
          type: 'welcome',
          userId: user.id,
        },
      });
    } catch (error) {
      logger.error('Error sending welcome SMS:', error);
      throw error;
    }
  }

  /**
   * Send promotion SMS
   * @param {string} phoneNumber - Phone number
   * @param {string} offerDescription - Offer description
   * @param {string} code - Promo code
   * @param {Date} expiresAt - Expiration date
   * @returns {Promise<Object>} Message result
   */
  async sendPromotion(phoneNumber, offerDescription, code, expiresAt) {
    try {
      const message = smsTemplates.promotionOffer(offerDescription, code, expiresAt);

      return await this.sendSMS(phoneNumber, message, {
        metadata: {
          type: 'promotion',
          code,
        },
      });
    } catch (error) {
      logger.error('Error sending promotion SMS:', error);
      throw error;
    }
  }

  /**
   * Send bulk SMS to multiple recipients
   * @param {Array<string>} phoneNumbers - Array of phone numbers
   * @param {string} message - Message to send
   * @returns {Promise<Object>} Bulk send results
   */
  async sendBulkSMS(phoneNumbers, message) {
    try {
      const results = {
        total: phoneNumbers.length,
        sent: 0,
        failed: 0,
        errors: [],
      };

      for (const phoneNumber of phoneNumbers) {
        try {
          await this.sendSMS(phoneNumber, message);
          results.sent++;
        } catch (error) {
          results.failed++;
          results.errors.push({
            phoneNumber,
            error: error.message,
          });
        }
      }

      logger.info('Bulk SMS completed', results);

      return results;
    } catch (error) {
      logger.error('Error sending bulk SMS:', error);
      throw error;
    }
  }

  /**
   * Log SMS in database
   * @param {string} to - Recipient phone number
   * @param {string} message - Message body
   * @param {string} status - Message status
   * @param {string} sid - Twilio message SID
   * @param {string} error - Error message if failed
   * @returns {Promise<void>}
   */
  async logSMS(to, message, status, sid = null, error = null) {
    try {
      // This assumes you have an SMSLog model in Prisma
      // If not, this will be skipped
      // await prisma.smsLog.create({
      //   data: {
      //     to,
      //     message,
      //     status,
      //     twilioSid: sid,
      //     error,
      //   },
      // });
    } catch (error) {
      // Silently fail if SMS logging is not available
      logger.debug('Could not log SMS:', error.message);
    }
  }

  /**
   * Validate phone number format (basic E.164 validation)
   * @param {string} phoneNumber - Phone number to validate
   * @returns {boolean} True if valid
   */
  isValidPhoneNumber(phoneNumber) {
    // Basic E.164 format validation: +[country code][number]
    const e164Regex = /^\+[1-9]\d{1,14}$/;
    return e164Regex.test(phoneNumber);
  }

  /**
   * Format phone number to E.164 format
   * @param {string} phoneNumber - Phone number
   * @param {string} countryCode - Default country code (default: +1 for US)
   * @returns {string} Formatted phone number
   */
  formatPhoneNumber(phoneNumber, countryCode = '+1') {
    // Remove all non-digit characters
    const digits = phoneNumber.replace(/\D/g, '');

    // If already has country code, return as is
    if (phoneNumber.startsWith('+')) {
      return phoneNumber;
    }

    // Add country code
    return `${countryCode}${digits}`;
  }

  /**
   * Get SMS delivery status
   * @param {string} messageSid - Twilio message SID
   * @returns {Promise<Object>} Message status
   */
  async getMessageStatus(messageSid) {
    try {
      if (!twilioClient.isInitialized()) {
        throw new Error('Twilio not initialized');
      }

      return await twilioClient.getMessageStatus(messageSid);
    } catch (error) {
      logger.error('Error getting message status:', error);
      throw error;
    }
  }
}

module.exports = new TwilioService();
