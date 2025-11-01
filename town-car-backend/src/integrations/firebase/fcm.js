/**
 * Firebase Cloud Messaging (FCM) Service
 *
 * Handles push notifications via Firebase Cloud Messaging.
 * Supports single device, multicast, and topic-based notifications.
 */

const firebaseAdmin = require('./firebase');
const logger = require('../../config/logger');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

class FCMService {
  /**
   * Send push notification to a single device
   * @param {string} token - FCM device token
   * @param {string} title - Notification title
   * @param {string} body - Notification body
   * @param {Object} data - Additional data payload
   * @param {Object} options - Additional options (badge, sound, etc.)
   * @returns {Promise<string>} Message ID
   */
  async sendPushNotification(token, title, body, data = {}, options = {}) {
    try {
      if (!firebaseAdmin.isInitialized()) {
        logger.warn('Firebase not initialized. Push notification not sent.');
        return null;
      }

      const message = {
        notification: {
          title,
          body,
        },
        data: {
          ...data,
          timestamp: new Date().toISOString(),
        },
        token,
        android: {
          priority: 'high',
          notification: {
            sound: options.sound || 'default',
            channelId: options.channelId || 'default',
            color: options.color || '#1976D2',
            icon: options.icon || 'ic_notification',
          },
        },
        apns: {
          payload: {
            aps: {
              badge: options.badge || 1,
              sound: options.sound || 'default',
              contentAvailable: true,
            },
          },
        },
      };

      const messaging = firebaseAdmin.getMessaging();
      const response = await messaging.send(message);

      logger.info('Push notification sent successfully', {
        messageId: response,
        token: token.substring(0, 20) + '...',
      });

      // Log notification in database
      await this.logNotification(token, title, body, 'sent', response);

      return response;
    } catch (error) {
      logger.error('Error sending push notification:', error);

      // Log failed notification
      await this.logNotification(token, title, body, 'failed', null, error.message);

      // Handle specific FCM errors
      if (error.code === 'messaging/invalid-registration-token' ||
          error.code === 'messaging/registration-token-not-registered') {
        // Token is invalid, remove from database
        await this.removeInvalidToken(token);
      }

      throw error;
    }
  }

  /**
   * Send notification to multiple devices
   * @param {Array<string>} tokens - Array of FCM device tokens
   * @param {string} title - Notification title
   * @param {string} body - Notification body
   * @param {Object} data - Additional data payload
   * @returns {Promise<Object>} Batch response
   */
  async sendMulticast(tokens, title, body, data = {}) {
    try {
      if (!firebaseAdmin.isInitialized()) {
        logger.warn('Firebase not initialized. Multicast notification not sent.');
        return null;
      }

      if (!tokens || tokens.length === 0) {
        throw new Error('No tokens provided for multicast');
      }

      const message = {
        notification: {
          title,
          body,
        },
        data: {
          ...data,
          timestamp: new Date().toISOString(),
        },
        tokens,
      };

      const messaging = firebaseAdmin.getMessaging();
      const response = await messaging.sendMulticast(message);

      logger.info('Multicast notification sent', {
        successCount: response.successCount,
        failureCount: response.failureCount,
        totalTokens: tokens.length,
      });

      // Handle failed tokens
      if (response.failureCount > 0) {
        const failedTokens = [];
        response.responses.forEach((resp, idx) => {
          if (!resp.success) {
            failedTokens.push(tokens[idx]);
            logger.warn('Failed to send to token', {
              token: tokens[idx].substring(0, 20) + '...',
              error: resp.error?.message,
            });

            // Remove invalid tokens
            if (resp.error?.code === 'messaging/invalid-registration-token' ||
                resp.error?.code === 'messaging/registration-token-not-registered') {
              this.removeInvalidToken(tokens[idx]);
            }
          }
        });
      }

      return {
        successCount: response.successCount,
        failureCount: response.failureCount,
        responses: response.responses,
      };
    } catch (error) {
      logger.error('Error sending multicast notification:', error);
      throw error;
    }
  }

  /**
   * Subscribe devices to a topic
   * @param {Array<string>} tokens - Device tokens
   * @param {string} topic - Topic name
   * @returns {Promise<Object>} Subscription result
   */
  async subscribeToTopic(tokens, topic) {
    try {
      if (!firebaseAdmin.isInitialized()) {
        logger.warn('Firebase not initialized. Topic subscription not performed.');
        return null;
      }

      const messaging = firebaseAdmin.getMessaging();
      const response = await messaging.subscribeToTopic(tokens, topic);

      logger.info('Devices subscribed to topic', {
        topic,
        successCount: response.successCount,
        failureCount: response.failureCount,
      });

      return response;
    } catch (error) {
      logger.error('Error subscribing to topic:', error);
      throw error;
    }
  }

  /**
   * Unsubscribe devices from a topic
   * @param {Array<string>} tokens - Device tokens
   * @param {string} topic - Topic name
   * @returns {Promise<Object>} Unsubscription result
   */
  async unsubscribeFromTopic(tokens, topic) {
    try {
      if (!firebaseAdmin.isInitialized()) {
        logger.warn('Firebase not initialized. Topic unsubscription not performed.');
        return null;
      }

      const messaging = firebaseAdmin.getMessaging();
      const response = await messaging.unsubscribeFromTopic(tokens, topic);

      logger.info('Devices unsubscribed from topic', {
        topic,
        successCount: response.successCount,
        failureCount: response.failureCount,
      });

      return response;
    } catch (error) {
      logger.error('Error unsubscribing from topic:', error);
      throw error;
    }
  }

  /**
   * Send notification to a topic
   * @param {string} topic - Topic name
   * @param {string} title - Notification title
   * @param {string} body - Notification body
   * @param {Object} data - Additional data payload
   * @returns {Promise<string>} Message ID
   */
  async sendToTopic(topic, title, body, data = {}) {
    try {
      if (!firebaseAdmin.isInitialized()) {
        logger.warn('Firebase not initialized. Topic notification not sent.');
        return null;
      }

      const message = {
        notification: {
          title,
          body,
        },
        data: {
          ...data,
          timestamp: new Date().toISOString(),
        },
        topic,
      };

      const messaging = firebaseAdmin.getMessaging();
      const response = await messaging.send(message);

      logger.info('Notification sent to topic', { topic, messageId: response });

      return response;
    } catch (error) {
      logger.error('Error sending to topic:', error);
      throw error;
    }
  }

  /**
   * Send notification to all users with a specific role
   * @param {string} role - User role (customer, mechanic, admin)
   * @param {string} title - Notification title
   * @param {string} body - Notification body
   * @param {Object} data - Additional data payload
   * @returns {Promise<Object>} Send result
   */
  async sendToRole(role, title, body, data = {}) {
    try {
      // Get all device tokens for users with specified role
      const users = await prisma.user.findMany({
        where: {
          role,
          fcmToken: { not: null },
        },
        select: {
          fcmToken: true,
        },
      });

      const tokens = users
        .map(u => u.fcmToken)
        .filter(token => token !== null);

      if (tokens.length === 0) {
        logger.warn(`No FCM tokens found for role: ${role}`);
        return { successCount: 0, failureCount: 0 };
      }

      return await this.sendMulticast(tokens, title, body, data);
    } catch (error) {
      logger.error('Error sending notification to role:', error);
      throw error;
    }
  }

  /**
   * Send notification to specific user
   * @param {string} userId - User ID
   * @param {string} title - Notification title
   * @param {string} body - Notification body
   * @param {Object} data - Additional data payload
   * @returns {Promise<string>} Message ID
   */
  async sendToUser(userId, title, body, data = {}) {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { fcmToken: true },
      });

      if (!user || !user.fcmToken) {
        logger.warn(`No FCM token found for user: ${userId}`);
        return null;
      }

      return await this.sendPushNotification(user.fcmToken, title, body, data);
    } catch (error) {
      logger.error('Error sending notification to user:', error);
      throw error;
    }
  }

  /**
   * Save/update FCM token for user
   * @param {string} userId - User ID
   * @param {string} token - FCM token
   * @returns {Promise<void>}
   */
  async saveUserToken(userId, token) {
    try {
      await prisma.user.update({
        where: { id: userId },
        data: { fcmToken: token },
      });

      logger.info(`FCM token saved for user: ${userId}`);
    } catch (error) {
      logger.error('Error saving FCM token:', error);
      throw error;
    }
  }

  /**
   * Remove invalid/expired token
   * @param {string} token - FCM token to remove
   * @returns {Promise<void>}
   */
  async removeInvalidToken(token) {
    try {
      await prisma.user.updateMany({
        where: { fcmToken: token },
        data: { fcmToken: null },
      });

      logger.info('Invalid FCM token removed from database');
    } catch (error) {
      logger.error('Error removing invalid token:', error);
    }
  }

  /**
   * Log notification in database
   * @param {string} token - Device token
   * @param {string} title - Notification title
   * @param {string} body - Notification body
   * @param {string} status - Status (sent, failed)
   * @param {string} messageId - FCM message ID
   * @param {string} error - Error message if failed
   * @returns {Promise<void>}
   */
  async logNotification(token, title, body, status, messageId = null, error = null) {
    try {
      // This assumes you have a Notification model in Prisma
      // If not, this will be skipped
      const user = await prisma.user.findFirst({
        where: { fcmToken: token },
        select: { id: true },
      });

      if (user) {
        // You may need to create this model in your Prisma schema
        // await prisma.notification.create({
        //   data: {
        //     userId: user.id,
        //     title,
        //     body,
        //     status,
        //     messageId,
        //     error,
        //   },
        // });
      }
    } catch (error) {
      // Silently fail if notification logging is not available
      logger.debug('Could not log notification:', error.message);
    }
  }
}

module.exports = new FCMService();
