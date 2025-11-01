/**
 * Notification Templates
 * Provides pre-formatted notification templates for various events
 */

/**
 * Format date for display
 * @param {Date|string} date - Date to format
 * @returns {string} Formatted date
 */
function formatDate(date) {
  const d = new Date(date);
  return d.toLocaleDateString('en-US', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Format time for display
 * @param {Date|string} date - Date to format
 * @returns {string} Formatted time
 */
function formatTime(date) {
  const d = new Date(date);
  return d.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Appointment confirmation notification
 * @param {Object} appointment - Appointment details
 * @returns {Object} Notification template
 */
function appointmentConfirmationNotification(appointment) {
  const services = appointment.services
    ?.map(s => s.service?.name || s.name)
    .join(', ') || 'Service';

  return {
    title: 'Appointment Confirmed',
    body: `Your appointment for ${services} on ${formatDate(appointment.scheduledAt)} is confirmed. See you soon!`,
    data: {
      appointmentId: appointment.id,
      type: 'APPOINTMENT_CONFIRMED',
      scheduledAt: appointment.scheduledAt,
    },
  };
}

/**
 * Appointment reminder notification
 * @param {Object} appointment - Appointment details
 * @param {number} hoursAhead - Hours until appointment
 * @returns {Object} Notification template
 */
function appointmentReminderNotification(appointment, hoursAhead = 24) {
  const services = appointment.services
    ?.map(s => s.service?.name || s.name)
    .join(', ') || 'your service';

  return {
    title: 'Appointment Reminder',
    body: `Reminder: Your appointment for ${services} is in ${hoursAhead} hours at ${formatTime(appointment.scheduledAt)}.`,
    data: {
      appointmentId: appointment.id,
      type: 'APPOINTMENT_REMINDER',
      scheduledAt: appointment.scheduledAt,
    },
  };
}

/**
 * Appointment cancellation notification
 * @param {Object} appointment - Appointment details
 * @param {string} reason - Cancellation reason
 * @returns {Object} Notification template
 */
function appointmentCancellationNotification(appointment, reason = '') {
  return {
    title: 'Appointment Cancelled',
    body: `Your appointment scheduled for ${formatDate(appointment.scheduledAt)} has been cancelled${reason ? `. Reason: ${reason}` : ''}.`,
    data: {
      appointmentId: appointment.id,
      type: 'APPOINTMENT_CANCELLED',
      reason,
    },
  };
}

/**
 * Service in progress notification
 * @param {Object} appointment - Appointment details
 * @returns {Object} Notification template
 */
function serviceInProgressNotification(appointment) {
  return {
    title: 'Service In Progress',
    body: `Your vehicle service has started. We'll notify you when it's ready for pickup.`,
    data: {
      appointmentId: appointment.id,
      type: 'APPOINTMENT_CONFIRMED',
      status: 'IN_PROGRESS',
    },
  };
}

/**
 * Service completed notification
 * @param {Object} appointment - Appointment details
 * @returns {Object} Notification template
 */
function serviceCompletedNotification(appointment) {
  return {
    title: 'Service Completed',
    body: `Great news! Your vehicle service is complete and ready for pickup. Thank you for choosing our service!`,
    data: {
      appointmentId: appointment.id,
      type: 'SERVICE_COMPLETED',
    },
  };
}

/**
 * Vehicle ready for pickup notification
 * @param {Object} appointment - Appointment details
 * @returns {Object} Notification template
 */
function vehicleReadyNotification(appointment) {
  return {
    title: 'Vehicle Ready for Pickup',
    body: `Your vehicle is ready for pickup! Please visit us at your convenience.`,
    data: {
      appointmentId: appointment.id,
      type: 'SERVICE_COMPLETED',
      status: 'READY_FOR_PICKUP',
    },
  };
}

/**
 * Payment confirmation notification
 * @param {Object} payment - Payment details
 * @returns {Object} Notification template
 */
function paymentConfirmationNotification(payment) {
  return {
    title: 'Payment Successful',
    body: `Payment of $${parseFloat(payment.totalAmount || payment.amount).toFixed(2)} received successfully. Thank you!`,
    data: {
      paymentId: payment.id,
      type: 'PAYMENT_RECEIVED',
      amount: payment.totalAmount?.toString() || payment.amount?.toString(),
    },
  };
}

/**
 * Payment receipt notification
 * @param {Object} payment - Payment details
 * @returns {Object} Notification template
 */
function paymentReceiptNotification(payment) {
  return {
    title: 'Payment Receipt',
    body: `Your payment receipt for $${parseFloat(payment.totalAmount || payment.amount).toFixed(2)} is ready. Check your email for details.`,
    data: {
      paymentId: payment.id,
      type: 'PAYMENT_RECEIVED',
      receiptUrl: payment.receiptUrl,
    },
  };
}

/**
 * Refund processed notification
 * @param {Object} payment - Payment details
 * @returns {Object} Notification template
 */
function refundProcessedNotification(payment) {
  const amount = payment.refundAmount || payment.totalAmount || payment.amount;
  return {
    title: 'Refund Processed',
    body: `A refund of $${parseFloat(amount).toFixed(2)} has been processed to your original payment method.`,
    data: {
      paymentId: payment.id,
      type: 'PAYMENT_RECEIVED',
      refundAmount: amount?.toString(),
    },
  };
}

/**
 * Loyalty points earned notification
 * @param {number} points - Points earned
 * @param {number} totalPoints - Total points balance
 * @returns {Object} Notification template
 */
function loyaltyPointsEarnedNotification(points, totalPoints) {
  return {
    title: 'Loyalty Points Earned',
    body: `You've earned ${points} loyalty points! Your new balance is ${totalPoints} points.`,
    data: {
      type: 'LOYALTY_POINTS_EARNED',
      pointsEarned: points,
      totalPoints,
    },
  };
}

/**
 * Maintenance reminder notification
 * @param {Object} vehicle - Vehicle details
 * @param {string} serviceType - Type of maintenance
 * @param {Date} dueDate - Due date
 * @returns {Object} Notification template
 */
function maintenanceReminderNotification(vehicle, serviceType, dueDate) {
  const vehicleName = `${vehicle.make?.name || ''} ${vehicle.model?.name || vehicle.year || ''}`.trim();

  return {
    title: 'Maintenance Due',
    body: `Your ${vehicleName} is due for ${serviceType}${dueDate ? ` by ${formatDate(dueDate)}` : ''}. Schedule an appointment today!`,
    data: {
      vehicleId: vehicle.id,
      type: 'MAINTENANCE_DUE',
      serviceType,
      dueDate: dueDate?.toISOString(),
    },
  };
}

/**
 * Promotion notification
 * @param {string} title - Promotion title
 * @param {string} description - Promotion description
 * @param {string} code - Promo code
 * @param {Date} expiresAt - Expiration date
 * @returns {Object} Notification template
 */
function promotionNotification(title, description, code = null, expiresAt = null) {
  let body = description;
  if (code) {
    body += ` Use code: ${code}`;
  }
  if (expiresAt) {
    body += `. Valid until ${formatDate(expiresAt)}`;
  }

  return {
    title: title || 'Special Offer',
    body,
    data: {
      type: 'PROMOTION',
      code,
      expiresAt: expiresAt?.toISOString(),
    },
  };
}

/**
 * Welcome notification for new users
 * @param {Object} user - User details
 * @returns {Object} Notification template
 */
function welcomeNotification(user) {
  return {
    title: 'Welcome to Town Car Service!',
    body: `Hi ${user.firstName}! Thanks for joining us. Book your first service today and get 10% off!`,
    data: {
      type: 'GENERAL',
      isWelcome: true,
    },
  };
}

/**
 * General announcement notification
 * @param {string} title - Announcement title
 * @param {string} message - Announcement message
 * @returns {Object} Notification template
 */
function generalAnnouncementNotification(title, message) {
  return {
    title,
    body: message,
    data: {
      type: 'GENERAL',
    },
  };
}

/**
 * Review request notification
 * @param {Object} appointment - Appointment details
 * @returns {Object} Notification template
 */
function reviewRequestNotification(appointment) {
  return {
    title: 'How was your service?',
    body: `We'd love to hear your feedback! Please take a moment to rate your recent service experience.`,
    data: {
      appointmentId: appointment.id,
      type: 'GENERAL',
      action: 'REVIEW_REQUEST',
    },
  };
}

/**
 * Account status update notification
 * @param {string} status - New account status
 * @param {string} reason - Reason for status change
 * @returns {Object} Notification template
 */
function accountStatusNotification(status, reason = '') {
  let body = `Your account status has been updated to: ${status}`;
  if (reason) {
    body += `. ${reason}`;
  }

  return {
    title: 'Account Status Update',
    body,
    data: {
      type: 'GENERAL',
      status,
    },
  };
}

module.exports = {
  formatDate,
  formatTime,
  appointmentConfirmationNotification,
  appointmentReminderNotification,
  appointmentCancellationNotification,
  serviceInProgressNotification,
  serviceCompletedNotification,
  vehicleReadyNotification,
  paymentConfirmationNotification,
  paymentReceiptNotification,
  refundProcessedNotification,
  loyaltyPointsEarnedNotification,
  maintenanceReminderNotification,
  promotionNotification,
  welcomeNotification,
  generalAnnouncementNotification,
  reviewRequestNotification,
  accountStatusNotification,
};
