/**
 * Notification Service
 * Handles all notification-related business logic including push, SMS, and email
 */

const { prisma } = require('../../config/database');
const fcm = require('../../integrations/firebase/fcm');
const twilioService = require('../../integrations/twilio/twilioService');
const emailService = require('../../integrations/sendgrid/emailService');
const AppError = require('../../utils/AppError');
const logger = require('../../config/logger');

class NotificationService {
  /**
   * Create notification record in database
   * @param {string} userId - User ID
   * @param {Object} notificationData - Notification data
   * @returns {Promise<Object>} Created notification
   */
  async createNotification(userId, notificationData) {
    try {
      const { type, title, message, data, channel = 'PUSH' } = notificationData;

      const notification = await prisma.notification.create({
        data: {
          userId,
          type: type || 'GENERAL',
          title,
          message,
          data: data || {},
          status: 'PENDING',
        },
      });

      logger.info('Notification created', { notificationId: notification.id, userId });
      return notification;
    } catch (error) {
      logger.error('Error creating notification:', error);
      throw error;
    }
  }

  /**
   * Get user's notifications with filters and pagination
   * @param {string} userId - User ID
   * @param {Object} filters - Filter options
   * @returns {Promise<Object>} Notifications with pagination
   */
  async getMyNotifications(userId, filters = {}) {
    try {
      const {
        page = 1,
        limit = 20,
        isRead,
        type,
        sortBy = 'createdAt',
        sortOrder = 'desc',
      } = filters;

      const skip = (page - 1) * limit;

      const where = { userId };

      if (isRead !== undefined) {
        where.readAt = isRead === 'true' || isRead === true ? { not: null } : null;
      }

      if (type) {
        where.type = type;
      }

      const [notifications, total] = await Promise.all([
        prisma.notification.findMany({
          where,
          skip,
          take: parseInt(limit),
          orderBy: { [sortBy]: sortOrder },
        }),
        prisma.notification.count({ where }),
      ]);

      return {
        notifications,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      logger.error('Error getting notifications:', error);
      throw error;
    }
  }

  /**
   * Get unread notification count
   * @param {string} userId - User ID
   * @returns {Promise<number>} Unread count
   */
  async getUnreadCount(userId) {
    try {
      const count = await prisma.notification.count({
        where: {
          userId,
          readAt: null,
        },
      });

      return count;
    } catch (error) {
      logger.error('Error getting unread count:', error);
      throw error;
    }
  }

  /**
   * Mark notification as read
   * @param {string} notificationId - Notification ID
   * @param {string} userId - User ID (for ownership verification)
   * @returns {Promise<Object>} Updated notification
   */
  async markAsRead(notificationId, userId) {
    try {
      const notification = await prisma.notification.findUnique({
        where: { id: notificationId },
      });

      if (!notification) {
        throw new AppError('Notification not found', 404);
      }

      if (notification.userId !== userId) {
        throw new AppError('Not authorized to update this notification', 403);
      }

      if (notification.readAt) {
        return notification; // Already read
      }

      const updated = await prisma.notification.update({
        where: { id: notificationId },
        data: {
          readAt: new Date(),
          status: 'READ',
        },
      });

      return updated;
    } catch (error) {
      logger.error('Error marking notification as read:', error);
      throw error;
    }
  }

  /**
   * Mark all notifications as read for a user
   * @param {string} userId - User ID
   * @returns {Promise<number>} Count of updated notifications
   */
  async markAllAsRead(userId) {
    try {
      const result = await prisma.notification.updateMany({
        where: {
          userId,
          readAt: null,
        },
        data: {
          readAt: new Date(),
          status: 'READ',
        },
      });

      logger.info('All notifications marked as read', { userId, count: result.count });
      return result.count;
    } catch (error) {
      logger.error('Error marking all as read:', error);
      throw error;
    }
  }

  /**
   * Delete notification (soft delete)
   * @param {string} notificationId - Notification ID
   * @param {string} userId - User ID (for ownership verification)
   * @returns {Promise<Object>} Deleted notification
   */
  async deleteNotification(notificationId, userId) {
    try {
      const notification = await prisma.notification.findUnique({
        where: { id: notificationId },
      });

      if (!notification) {
        throw new AppError('Notification not found', 404);
      }

      if (notification.userId !== userId) {
        throw new AppError('Not authorized to delete this notification', 403);
      }

      // Soft delete by marking as deleted
      const deleted = await prisma.notification.delete({
        where: { id: notificationId },
      });

      logger.info('Notification deleted', { notificationId, userId });
      return deleted;
    } catch (error) {
      logger.error('Error deleting notification:', error);
      throw error;
    }
  }

  /**
   * Send push notification via Firebase FCM
   * @param {string} userId - User ID
   * @param {string} title - Notification title
   * @param {string} body - Notification body
   * @param {Object} data - Additional data
   * @returns {Promise<Object>} Send result
   */
  async sendPushNotification(userId, title, body, data = {}) {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { id: true, email: true, firstName: true },
      });

      if (!user) {
        throw new AppError('User not found', 404);
      }

      // Create notification record
      const notification = await this.createNotification(userId, {
        type: data.type || 'GENERAL',
        title,
        message: body,
        data,
        channel: 'PUSH',
      });

      try {
        // Send via FCM
        const result = await fcm.sendToUser(userId, title, body, {
          ...data,
          notificationId: notification.id,
        });

        if (result) {
          // Update notification status
          await prisma.notification.update({
            where: { id: notification.id },
            data: { status: 'SENT', sentAt: new Date() },
          });
        }

        return { success: true, notificationId: notification.id, fcmResult: result };
      } catch (fcmError) {
        logger.warn('FCM push failed, notification saved:', fcmError.message);
        // Update notification status as failed
        await prisma.notification.update({
          where: { id: notification.id },
          data: { status: 'FAILED' },
        });

        return { success: false, notificationId: notification.id, error: fcmError.message };
      }
    } catch (error) {
      logger.error('Error sending push notification:', error);
      throw error;
    }
  }

  /**
   * Send SMS notification
   * @param {string} userId - User ID
   * @param {string} message - SMS message
   * @returns {Promise<Object>} Send result
   */
  async sendSMS(userId, message) {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { id: true, phone: true, firstName: true },
      });

      if (!user) {
        throw new AppError('User not found', 404);
      }

      if (!user.phone) {
        throw new AppError('User has no phone number', 400);
      }

      // Create notification record
      const notification = await this.createNotification(userId, {
        type: 'GENERAL',
        title: 'SMS Notification',
        message,
        channel: 'SMS',
      });

      try {
        // Send via Twilio
        const result = await twilioService.sendSMS(user.phone, message);

        if (result) {
          await prisma.notification.update({
            where: { id: notification.id },
            data: { status: 'SENT', sentAt: new Date() },
          });
        }

        return { success: true, notificationId: notification.id, smsResult: result };
      } catch (smsError) {
        logger.warn('SMS send failed:', smsError.message);
        await prisma.notification.update({
          where: { id: notification.id },
          data: { status: 'FAILED' },
        });

        return { success: false, notificationId: notification.id, error: smsError.message };
      }
    } catch (error) {
      logger.error('Error sending SMS:', error);
      throw error;
    }
  }

  /**
   * Send email notification
   * @param {string} userId - User ID
   * @param {string} subject - Email subject
   * @param {string} htmlContent - Email HTML content
   * @returns {Promise<Object>} Send result
   */
  async sendEmail(userId, subject, htmlContent) {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { id: true, email: true, firstName: true },
      });

      if (!user) {
        throw new AppError('User not found', 404);
      }

      // Create notification record
      const notification = await this.createNotification(userId, {
        type: 'GENERAL',
        title: subject,
        message: htmlContent.substring(0, 200), // Store preview
        channel: 'EMAIL',
      });

      try {
        // Send via SendGrid
        const result = await emailService.sendEmail(user.email, subject, htmlContent);

        if (result) {
          await prisma.notification.update({
            where: { id: notification.id },
            data: { status: 'SENT', sentAt: new Date() },
          });
        }

        return { success: true, notificationId: notification.id, emailResult: result };
      } catch (emailError) {
        logger.warn('Email send failed:', emailError.message);
        await prisma.notification.update({
          where: { id: notification.id },
          data: { status: 'FAILED' },
        });

        return { success: false, notificationId: notification.id, error: emailError.message };
      }
    } catch (error) {
      logger.error('Error sending email:', error);
      throw error;
    }
  }

  /**
   * Send multi-channel notification
   * @param {string} userId - User ID
   * @param {Object} notification - Notification content
   * @param {Array<string>} channels - Channels to use ['PUSH', 'SMS', 'EMAIL']
   * @returns {Promise<Object>} Results for each channel
   */
  async sendNotification(userId, notification, channels = ['PUSH']) {
    try {
      const { title, message, data = {} } = notification;
      const results = {};

      for (const channel of channels) {
        switch (channel.toUpperCase()) {
          case 'PUSH':
            results.push = await this.sendPushNotification(userId, title, message, data);
            break;
          case 'SMS':
            results.sms = await this.sendSMS(userId, message);
            break;
          case 'EMAIL':
            results.email = await this.sendEmail(userId, title, message);
            break;
          default:
            logger.warn('Unknown notification channel:', channel);
        }
      }

      return results;
    } catch (error) {
      logger.error('Error sending multi-channel notification:', error);
      throw error;
    }
  }

  /**
   * Send bulk notification to multiple users
   * @param {Array<string>} userIds - Array of user IDs
   * @param {Object} notification - Notification content
   * @param {Array<string>} channels - Channels to use
   * @returns {Promise<Object>} Results summary
   */
  async sendBulkNotification(userIds, notification, channels = ['PUSH']) {
    try {
      const batchSize = 100;
      const results = {
        total: userIds.length,
        successful: 0,
        failed: 0,
        errors: [],
      };

      // Process in batches
      for (let i = 0; i < userIds.length; i += batchSize) {
        const batch = userIds.slice(i, i + batchSize);

        await Promise.allSettled(
          batch.map(async (userId) => {
            try {
              await this.sendNotification(userId, notification, channels);
              results.successful++;
            } catch (error) {
              results.failed++;
              results.errors.push({
                userId,
                error: error.message,
              });
            }
          })
        );
      }

      logger.info('Bulk notification completed', results);
      return results;
    } catch (error) {
      logger.error('Error sending bulk notification:', error);
      throw error;
    }
  }

  /**
   * Send appointment notification
   * @param {string} appointmentId - Appointment ID
   * @param {string} type - Notification type
   * @returns {Promise<Object>} Send result
   */
  async sendAppointmentNotification(appointmentId, type) {
    try {
      const appointment = await prisma.appointment.findUnique({
        where: { id: appointmentId },
        include: {
          customer: true,
          vehicle: { include: { make: true, model: true } },
          services: { include: { service: true } },
        },
      });

      if (!appointment) {
        throw new AppError('Appointment not found', 404);
      }

      const user = appointment.customer;
      let notification;

      switch (type) {
        case 'confirmation':
          notification = {
            title: 'Appointment Confirmed',
            message: `Your appointment for ${appointment.vehicle.make.name} ${appointment.vehicle.model.name} on ${new Date(appointment.scheduledAt).toLocaleString()} has been confirmed.`,
            data: {
              type: 'APPOINTMENT_CONFIRMED',
              appointmentId: appointment.id,
            },
          };
          break;

        case 'reminder':
          notification = {
            title: 'Appointment Reminder',
            message: `Reminder: Your appointment is scheduled for ${new Date(appointment.scheduledAt).toLocaleString()}.`,
            data: {
              type: 'APPOINTMENT_REMINDER',
              appointmentId: appointment.id,
            },
          };
          break;

        case 'status_update':
          notification = {
            title: 'Appointment Status Update',
            message: `Your appointment status has been updated to: ${appointment.status}`,
            data: {
              type: 'APPOINTMENT_CONFIRMED',
              appointmentId: appointment.id,
              status: appointment.status,
            },
          };
          break;

        case 'completion':
          notification = {
            title: 'Service Completed',
            message: `Your service for ${appointment.vehicle.make.name} ${appointment.vehicle.model.name} has been completed. Thank you!`,
            data: {
              type: 'SERVICE_COMPLETED',
              appointmentId: appointment.id,
            },
          };
          break;

        default:
          throw new AppError('Invalid notification type', 400);
      }

      return await this.sendNotification(user.id, notification, ['PUSH', 'SMS']);
    } catch (error) {
      logger.error('Error sending appointment notification:', error);
      throw error;
    }
  }

  /**
   * Send payment notification
   * @param {string} paymentId - Payment ID
   * @param {string} type - Notification type
   * @returns {Promise<Object>} Send result
   */
  async sendPaymentNotification(paymentId, type) {
    try {
      const payment = await prisma.payment.findUnique({
        where: { id: paymentId },
        include: {
          appointment: {
            include: {
              customer: true,
            },
          },
        },
      });

      if (!payment) {
        throw new AppError('Payment not found', 404);
      }

      const user = payment.appointment.customer;
      let notification;

      switch (type) {
        case 'confirmation':
          notification = {
            title: 'Payment Successful',
            message: `Your payment of $${payment.totalAmount} has been received. Thank you!`,
            data: {
              type: 'PAYMENT_RECEIVED',
              paymentId: payment.id,
              amount: payment.totalAmount.toString(),
            },
          };
          break;

        case 'receipt':
          notification = {
            title: 'Payment Receipt',
            message: `Receipt for payment of $${payment.totalAmount}. Transaction ID: ${payment.id}`,
            data: {
              type: 'PAYMENT_RECEIVED',
              paymentId: payment.id,
            },
          };
          break;

        case 'refund':
          notification = {
            title: 'Refund Processed',
            message: `A refund of $${payment.refundAmount || payment.totalAmount} has been processed.`,
            data: {
              type: 'PAYMENT_RECEIVED',
              paymentId: payment.id,
            },
          };
          break;

        default:
          throw new AppError('Invalid notification type', 400);
      }

      return await this.sendNotification(user.id, notification, ['PUSH', 'EMAIL']);
    } catch (error) {
      logger.error('Error sending payment notification:', error);
      throw error;
    }
  }

  /**
   * Get all notifications (Admin)
   * @param {Object} filters - Filter options
   * @returns {Promise<Object>} Notifications with pagination
   */
  async getAllNotifications(filters = {}) {
    try {
      const { page = 1, limit = 50, status, type, userId } = filters;
      const skip = (page - 1) * limit;

      const where = {};

      if (status) where.status = status;
      if (type) where.type = type;
      if (userId) where.userId = userId;

      const [notifications, total] = await Promise.all([
        prisma.notification.findMany({
          where,
          skip,
          take: parseInt(limit),
          orderBy: { createdAt: 'desc' },
          include: {
            user: {
              select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
              },
            },
          },
        }),
        prisma.notification.count({ where }),
      ]);

      return {
        notifications,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      logger.error('Error getting all notifications:', error);
      throw error;
    }
  }
}

module.exports = new NotificationService();
