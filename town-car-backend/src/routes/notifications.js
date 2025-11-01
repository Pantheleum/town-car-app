const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getMyNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  getAllNotifications,
  sendNotification,
  sendBulkNotification,
  sendAppointmentNotification,
  sendPaymentNotification,
} = require('../controllers/notificationController');

/**
 * Notification Management Routes
 */

// Customer routes
router.get('/my-notifications', protect, getMyNotifications);
router.get('/unread-count', protect, getUnreadCount);
router.put('/:id/read', protect, markAsRead);
router.put('/mark-all-read', protect, markAllAsRead);
router.delete('/:id', protect, deleteNotification);

// Admin routes
router.get('/', protect, authorize('ADMIN', 'MANAGER'), getAllNotifications);
router.post('/send', protect, authorize('ADMIN', 'MANAGER'), sendNotification);
router.post('/send-bulk', protect, authorize('ADMIN', 'MANAGER'), sendBulkNotification);
router.post('/appointment/:appointmentId', protect, authorize('ADMIN', 'MANAGER'), sendAppointmentNotification);
router.post('/payment/:paymentId', protect, authorize('ADMIN', 'MANAGER'), sendPaymentNotification);

module.exports = router;
