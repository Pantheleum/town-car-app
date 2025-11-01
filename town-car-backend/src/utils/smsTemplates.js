/**
 * SMS templates for various notifications
 * Keep messages concise (under 160 characters when possible)
 */

/**
 * Format date for SMS
 * @param {Date} date - Date object
 * @returns {String} Formatted date
 */
const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

/**
 * Appointment confirmation SMS
 * @param {Object} appointment - Appointment details
 * @returns {String} SMS message
 */
exports.appointmentConfirmation = (appointment) => {
  return `Town Car: Your appointment is confirmed for ${formatDate(appointment.scheduledAt)}. Appointment #${appointment.appointmentNumber}. ${appointment.vehicle.year} ${appointment.vehicle.make.name} ${appointment.vehicle.model.name}. See you soon!`;
};

/**
 * Appointment reminder SMS
 * @param {Object} appointment - Appointment details
 * @returns {String} SMS message
 */
exports.appointmentReminder = (appointment) => {
  return `Town Car Reminder: Your appointment is tomorrow at ${formatDate(appointment.scheduledAt)}. Appointment #${appointment.appointmentNumber}. Reply CANCEL to cancel.`;
};

/**
 * Appointment status update SMS
 * @param {Object} appointment - Appointment details
 * @param {String} status - New status
 * @returns {String} SMS message
 */
exports.statusUpdate = (appointment, status) => {
  const statusMessages = {
    CONFIRMED: `Town Car: Your appointment #${appointment.appointmentNumber} has been confirmed for ${formatDate(appointment.scheduledAt)}.`,
    IN_PROGRESS: `Town Car: We've started working on your ${appointment.vehicle.year} ${appointment.vehicle.make.name}. We'll notify you when it's ready!`,
    COMPLETED: `Town Car: Your vehicle is ready! Service completed for appointment #${appointment.appointmentNumber}. Thank you!`,
    CANCELLED: `Town Car: Your appointment #${appointment.appointmentNumber} has been cancelled. Contact us to reschedule: ${process.env.SUPPORT_PHONE || '(555) 123-4567'}`,
  };

  return statusMessages[status] || `Town Car: Appointment #${appointment.appointmentNumber} status: ${status}`;
};

/**
 * Payment confirmation SMS
 * @param {Object} payment - Payment details
 * @returns {String} SMS message
 */
exports.paymentConfirmation = (payment) => {
  const amount = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(payment.totalAmount);

  return `Town Car: Payment of ${amount} received. Receipt #${payment.id}. Thank you for your business!`;
};

/**
 * Vehicle ready for pickup SMS
 * @param {Object} appointment - Appointment details
 * @returns {String} SMS message
 */
exports.vehicleReadyForPickup = (appointment) => {
  return `Town Car: Your ${appointment.vehicle.year} ${appointment.vehicle.make.name} is ready for pickup! Appointment #${appointment.appointmentNumber}. See you soon!`;
};

/**
 * Maintenance reminder SMS
 * @param {Object} reminder - Maintenance reminder details
 * @returns {String} SMS message
 */
exports.maintenanceReminder = (reminder) => {
  return `Town Car: Your ${reminder.vehicle.year} ${reminder.vehicle.make.name} is due for ${reminder.serviceType}. Schedule your appointment today!`;
};

/**
 * Welcome SMS for new users
 * @param {String} firstName - User first name
 * @returns {String} SMS message
 */
exports.welcomeSMS = (firstName) => {
  return `Welcome to Town Car Service, ${firstName}! Book your first appointment and earn loyalty points. Download our app today!`;
};

/**
 * Password reset verification code SMS
 * @param {String} code - Verification code
 * @returns {String} SMS message
 */
exports.passwordResetCode = (code) => {
  return `Town Car: Your password reset code is ${code}. This code expires in 10 minutes. Do not share this code.`;
};

/**
 * Loyalty points earned SMS
 * @param {Number} points - Points earned
 * @param {Number} totalPoints - Total points balance
 * @returns {String} SMS message
 */
exports.loyaltyPointsEarned = (points, totalPoints) => {
  return `Town Car: You earned ${points} loyalty points! Your total: ${totalPoints} points. Redeem them on your next visit!`;
};

/**
 * Promotional SMS
 * @param {String} message - Promotional message
 * @returns {String} SMS message
 */
exports.promotional = (message) => {
  return `Town Car Special: ${message} Reply STOP to unsubscribe.`;
};

/**
 * Appointment cancelled by staff SMS
 * @param {Object} appointment - Appointment details
 * @param {String} reason - Cancellation reason
 * @returns {String} SMS message
 */
exports.appointmentCancelledByStaff = (appointment, reason) => {
  return `Town Car: We had to cancel appointment #${appointment.appointmentNumber}. Reason: ${reason}. Please call us to reschedule: ${process.env.SUPPORT_PHONE || '(555) 123-4567'}`;
};

/**
 * Staff assigned to appointment SMS
 * @param {Object} appointment - Appointment details
 * @param {Object} staff - Staff details
 * @returns {String} SMS message
 */
exports.staffAssigned = (appointment, staff) => {
  return `Town Car: ${staff.user.firstName} ${staff.user.lastName} has been assigned to your appointment #${appointment.appointmentNumber}. Scheduled for ${formatDate(appointment.scheduledAt)}.`;
};
