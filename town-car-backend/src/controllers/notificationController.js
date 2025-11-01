/**
 * Notification Controller
 * Handles HTTP requests for notification management
 */

const notificationService = require('../services/notifications/notificationService');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');

/**
 * Get current user's notifications
 * @route GET /api/notifications/my-notifications
 * @access Private
 */
exports.getMyNotifications = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const filters = {
    page: req.query.page,
    limit: req.query.limit,
    isRead: req.query.isRead,
    type: req.query.type,
    sortBy: req.query.sortBy,
    sortOrder: req.query.sortOrder,
  };

  const result = await notificationService.getMyNotifications(userId, filters);

  res.status(200).json({
    success: true,
    data: result.notifications,
    pagination: result.pagination,
  });
});

/**
 * Get unread notification count
 * @route GET /api/notifications/unread-count
 * @access Private
 */
exports.getUnreadCount = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const count = await notificationService.getUnreadCount(userId);

  res.status(200).json({
    success: true,
    data: { count },
  });
});

/**
 * Mark notification as read
 * @route PUT /api/notifications/:id/read
 * @access Private
 */
exports.markAsRead = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  const notification = await notificationService.markAsRead(id, userId);

  res.status(200).json({
    success: true,
    message: 'Notification marked as read',
    data: notification,
  });
});

/**
 * Mark all notifications as read
 * @route PUT /api/notifications/mark-all-read
 * @access Private
 */
exports.markAllAsRead = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const count = await notificationService.markAllAsRead(userId);

  res.status(200).json({
    success: true,
    message: `${count} notifications marked as read`,
    data: { count },
  });
});

/**
 * Delete notification
 * @route DELETE /api/notifications/:id
 * @access Private
 */
exports.deleteNotification = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  await notificationService.deleteNotification(id, userId);

  res.status(200).json({
    success: true,
    message: 'Notification deleted successfully',
  });
});

/**
 * Get all notifications (Admin)
 * @route GET /api/notifications
 * @access Private/Admin
 */
exports.getAllNotifications = asyncHandler(async (req, res) => {
  const filters = {
    page: req.query.page,
    limit: req.query.limit,
    status: req.query.status,
    type: req.query.type,
    userId: req.query.userId,
  };

  const result = await notificationService.getAllNotifications(filters);

  res.status(200).json({
    success: true,
    data: result.notifications,
    pagination: result.pagination,
  });
});

/**
 * Send notification to user (Admin)
 * @route POST /api/notifications/send
 * @access Private/Admin
 */
exports.sendNotification = asyncHandler(async (req, res) => {
  const { userId, title, message, data, channels } = req.body;

  if (!userId || !title || !message) {
    throw new AppError('userId, title, and message are required', 400);
  }

  const notification = { title, message, data };
  const result = await notificationService.sendNotification(
    userId,
    notification,
    channels || ['PUSH']
  );

  res.status(200).json({
    success: true,
    message: 'Notification sent successfully',
    data: result,
  });
});

/**
 * Send bulk notification (Admin)
 * @route POST /api/notifications/send-bulk
 * @access Private/Admin
 */
exports.sendBulkNotification = asyncHandler(async (req, res) => {
  const { userIds, title, message, data, channels } = req.body;

  if (!userIds || !Array.isArray(userIds) || userIds.length === 0) {
    throw new AppError('userIds array is required', 400);
  }

  if (!title || !message) {
    throw new AppError('title and message are required', 400);
  }

  const notification = { title, message, data };
  const result = await notificationService.sendBulkNotification(
    userIds,
    notification,
    channels || ['PUSH']
  );

  res.status(200).json({
    success: true,
    message: 'Bulk notification sent',
    data: result,
  });
});

/**
 * Send appointment notification
 * @route POST /api/notifications/appointment/:appointmentId
 * @access Private/Admin
 */
exports.sendAppointmentNotification = asyncHandler(async (req, res) => {
  const { appointmentId } = req.params;
  const { type } = req.body;

  if (!type) {
    throw new AppError('Notification type is required', 400);
  }

  const result = await notificationService.sendAppointmentNotification(appointmentId, type);

  res.status(200).json({
    success: true,
    message: 'Appointment notification sent',
    data: result,
  });
});

/**
 * Send payment notification
 * @route POST /api/notifications/payment/:paymentId
 * @access Private/Admin
 */
exports.sendPaymentNotification = asyncHandler(async (req, res) => {
  const { paymentId } = req.params;
  const { type } = req.body;

  if (!type) {
    throw new AppError('Notification type is required', 400);
  }

  const result = await notificationService.sendPaymentNotification(paymentId, type);

  res.status(200).json({
    success: true,
    message: 'Payment notification sent',
    data: result,
  });
});
