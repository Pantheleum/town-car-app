/**
 * SendGrid Email Service - Business Logic Wrapper
 */

const sendGridClient = require('./sendgrid');
const emailTemplates = require('./emailTemplates');
const logger = require('../../config/logger');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

class EmailService {
  async sendEmail(to, subject, htmlContent, textContent = null) {
    try {
      if (!sendGridClient.isInitialized()) {
        logger.warn('SendGrid not initialized. Email not sent.');
        return null;
      }

      return await sendGridClient.sendEmail({
        to,
        subject,
        html: htmlContent,
        text: textContent || subject,
      });
    } catch (error) {
      logger.error('Error sending email:', error);
      throw error;
    }
  }

  async sendTemplateEmail(to, templateId, dynamicData) {
    try {
      if (!sendGridClient.isInitialized()) {
        return null;
      }

      return await sendGridClient.sendTemplateEmail({
        to,
        templateId,
        dynamicTemplateData: dynamicData,
      });
    } catch (error) {
      logger.error('Error sending template email:', error);
      throw error;
    }
  }

  async sendAppointmentConfirmation(user, appointment) {
    try {
      const email = emailTemplates.appointmentConfirmationEmail(appointment, user);
      return await this.sendEmail(user.email, email.subject, email.html, email.text);
    } catch (error) {
      logger.error('Error sending appointment confirmation email:', error);
      throw error;
    }
  }

  async sendAppointmentReminder(user, appointment) {
    try {
      const email = emailTemplates.appointmentReminderEmail(appointment, user);
      return await this.sendEmail(user.email, email.subject, email.html, email.text);
    } catch (error) {
      logger.error('Error sending appointment reminder email:', error);
      throw error;
    }
  }

  async sendPaymentReceipt(user, payment, appointment) {
    try {
      const email = emailTemplates.paymentReceiptEmail(payment, user, appointment);
      return await this.sendEmail(user.email, email.subject, email.html, email.text);
    } catch (error) {
      logger.error('Error sending payment receipt email:', error);
      throw error;
    }
  }

  async sendWelcomeEmail(user) {
    try {
      const email = emailTemplates.welcomeEmail(user);
      return await this.sendEmail(user.email, email.subject, email.html, email.text);
    } catch (error) {
      logger.error('Error sending welcome email:', error);
      throw error;
    }
  }

  async sendPasswordReset(user, resetLink) {
    try {
      const email = emailTemplates.passwordResetEmail(user, resetLink);
      return await this.sendEmail(user.email, email.subject, email.html, email.text);
    } catch (error) {
      logger.error('Error sending password reset email:', error);
      throw error;
    }
  }

  async sendServiceCompletedEmail(user, appointment) {
    try {
      const email = emailTemplates.serviceCompletedEmail(appointment, user);
      return await this.sendEmail(user.email, email.subject, email.html, email.text);
    } catch (error) {
      logger.error('Error sending service completed email:', error);
      throw error;
    }
  }
}

module.exports = new EmailService();
