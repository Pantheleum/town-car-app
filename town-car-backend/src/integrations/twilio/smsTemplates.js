/**
 * SMS Message Templates
 *
 * Provides pre-formatted SMS message templates for various use cases.
 */

const logger = require('../../config/logger');

class SMSTemplates {
  /**
   * Format appointment date and time
   * @param {Date} date - Appointment date
   * @returns {string} Formatted date/time string
   */
  formatDateTime(date) {
    const options = {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    };
    return new Date(date).toLocaleString('en-US', options);
  }

  /**
   * Appointment confirmation message
   * @param {Object} appointment - Appointment details
   * @param {Object} user - User details
   * @returns {string} SMS message
   */
  appointmentConfirmation(appointment, user) {
    const dateTime = this.formatDateTime(appointment.scheduledAt);
    const serviceName = appointment.service?.name || 'Service';

    return `Hi ${user.firstName}! Your ${serviceName} appointment is confirmed for ${dateTime}. Location: Town Car Service Center. Reply CANCEL to cancel. - Town Car`;
  }

  /**
   * Appointment reminder message (24 hours before)
   * @param {Object} appointment - Appointment details
   * @param {Object} user - User details
   * @returns {string} SMS message
   */
  appointmentReminder(appointment, user) {
    const dateTime = this.formatDateTime(appointment.scheduledAt);
    const serviceName = appointment.service?.name || 'Service';

    return `Reminder: Your ${serviceName} appointment is tomorrow at ${dateTime}. Location: Town Car Service Center. See you soon! - Town Car`;
  }

  /**
   * Appointment reminder message (2 hours before)
   * @param {Object} appointment - Appointment details
   * @param {Object} user - User details
   * @returns {string} SMS message
   */
  appointmentReminderShort(appointment, user) {
    const time = new Date(appointment.scheduledAt).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });

    return `Reminder: Your appointment is in 2 hours at ${time}. We're ready to service your vehicle! - Town Car`;
  }

  /**
   * Appointment cancelled message
   * @param {Object} appointment - Appointment details
   * @param {Object} user - User details
   * @param {string} reason - Cancellation reason
   * @returns {string} SMS message
   */
  appointmentCancelled(appointment, user, reason = null) {
    const dateTime = this.formatDateTime(appointment.scheduledAt);
    const reasonText = reason ? ` Reason: ${reason}.` : '';

    return `Your appointment scheduled for ${dateTime} has been cancelled.${reasonText} Call us to reschedule: (555) 123-4567. - Town Car`;
  }

  /**
   * Appointment rescheduled message
   * @param {Object} oldAppointment - Original appointment
   * @param {Object} newAppointment - New appointment
   * @param {Object} user - User details
   * @returns {string} SMS message
   */
  appointmentRescheduled(oldAppointment, newAppointment, user) {
    const oldDateTime = this.formatDateTime(oldAppointment.scheduledAt);
    const newDateTime = this.formatDateTime(newAppointment.scheduledAt);

    return `Your appointment has been rescheduled from ${oldDateTime} to ${newDateTime}. Reply CONFIRM to accept or call us: (555) 123-4567. - Town Car`;
  }

  /**
   * Service in progress message
   * @param {Object} appointment - Appointment details
   * @param {Object} user - User details
   * @returns {string} SMS message
   */
  serviceInProgress(appointment, user) {
    return `Good news ${user.firstName}! We've started working on your vehicle. We'll notify you when it's ready for pickup. - Town Car`;
  }

  /**
   * Service completed message
   * @param {Object} appointment - Appointment details
   * @param {Object} user - User details
   * @returns {string} SMS message
   */
  serviceCompleted(appointment, user) {
    return `Great news! Your vehicle is ready for pickup. Total: $${appointment.totalPrice}. We're open until 6 PM. Thanks for choosing Town Car!`;
  }

  /**
   * Payment received confirmation
   * @param {Object} payment - Payment details
   * @param {Object} user - User details
   * @returns {string} SMS message
   */
  paymentConfirmation(payment, user) {
    return `Payment received! Amount: $${payment.amount} for ${payment.description || 'services'}. Receipt sent to ${user.email}. Thank you! - Town Car`;
  }

  /**
   * Payment failed notification
   * @param {Object} payment - Payment details
   * @param {Object} user - User details
   * @returns {string} SMS message
   */
  paymentFailed(payment, user) {
    return `Payment failed for $${payment.amount}. Please update your payment method or contact us at (555) 123-4567. - Town Car`;
  }

  /**
   * Refund processed notification
   * @param {Object} refund - Refund details
   * @param {Object} user - User details
   * @returns {string} SMS message
   */
  refundProcessed(refund, user) {
    return `Refund of $${refund.amount} has been processed to your original payment method. It may take 5-7 business days to appear. Questions? Call (555) 123-4567. - Town Car`;
  }

  /**
   * OTP verification code
   * @param {string} code - Verification code
   * @param {number} expiresIn - Expiration time in minutes
   * @returns {string} SMS message
   */
  verificationCode(code, expiresIn = 10) {
    return `Your Town Car verification code is: ${code}. Valid for ${expiresIn} minutes. Do not share this code with anyone.`;
  }

  /**
   * Welcome message for new users
   * @param {Object} user - User details
   * @returns {string} SMS message
   */
  welcomeMessage(user) {
    return `Welcome to Town Car, ${user.firstName}! We're excited to service your vehicle. Download our app or visit our website to book your first appointment. - Town Car`;
  }

  /**
   * Vehicle ready for pickup
   * @param {Object} appointment - Appointment details
   * @param {Object} user - User details
   * @param {string} location - Pickup location
   * @returns {string} SMS message
   */
  vehicleReadyForPickup(appointment, user, location = 'Town Car Service Center') {
    return `${user.firstName}, your vehicle is ready! Pick up at: ${location}. Bring this text and your ID. We're open Mon-Sat 8AM-6PM. - Town Car`;
  }

  /**
   * Review request message
   * @param {Object} user - User details
   * @param {string} reviewLink - Review link
   * @returns {string} SMS message
   */
  reviewRequest(user, reviewLink) {
    return `Hi ${user.firstName}! How was your experience with Town Car? We'd love your feedback: ${reviewLink}. Thanks for choosing us!`;
  }

  /**
   * Promotion/offer message
   * @param {string} offerDescription - Offer description
   * @param {string} code - Promo code
   * @param {Date} expiresAt - Expiration date
   * @returns {string} SMS message
   */
  promotionOffer(offerDescription, code, expiresAt) {
    const expiryDate = new Date(expiresAt).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
    });

    return `Special Offer! ${offerDescription} Use code: ${code} when booking. Valid until ${expiryDate}. - Town Car`;
  }

  /**
   * Service warranty reminder
   * @param {Object} user - User details
   * @param {Object} service - Service details
   * @param {Date} warrantyExpires - Warranty expiration
   * @returns {string} SMS message
   */
  warrantyReminder(user, service, warrantyExpires) {
    const expiryDate = new Date(warrantyExpires).toLocaleDateString('en-US');

    return `Reminder: Your warranty for ${service.name} expires on ${expiryDate}. Book a free inspection before it expires! - Town Car`;
  }

  /**
   * Maintenance due reminder
   * @param {Object} user - User details
   * @param {Object} vehicle - Vehicle details
   * @param {string} maintenanceType - Type of maintenance
   * @returns {string} SMS message
   */
  maintenanceDueReminder(user, vehicle, maintenanceType) {
    return `Hi ${user.firstName}! Your ${vehicle.year} ${vehicle.make} ${vehicle.model} is due for ${maintenanceType}. Book now to keep your vehicle running smoothly! - Town Car`;
  }

  /**
   * Mechanic assigned notification
   * @param {Object} appointment - Appointment details
   * @param {Object} mechanic - Mechanic details
   * @returns {string} SMS message
   */
  mechanicAssigned(appointment, mechanic) {
    return `Your appointment has been assigned to ${mechanic.firstName}, our certified technician. They'll take great care of your vehicle! - Town Car`;
  }

  /**
   * Estimated completion time update
   * @param {Object} appointment - Appointment details
   * @param {Date} estimatedCompletion - Estimated completion time
   * @returns {string} SMS message
   */
  estimatedCompletionUpdate(appointment, estimatedCompletion) {
    const time = new Date(estimatedCompletion).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });

    return `Update: Your vehicle should be ready by ${time}. We'll notify you when it's complete. Thanks for your patience! - Town Car`;
  }

  /**
   * Additional work required notification
   * @param {Object} appointment - Appointment details
   * @param {string} additionalWork - Description of additional work
   * @param {number} additionalCost - Additional cost
   * @returns {string} SMS message
   */
  additionalWorkRequired(appointment, additionalWork, additionalCost) {
    return `Important: We found ${additionalWork} that needs attention. Additional cost: $${additionalCost}. Please call us to approve: (555) 123-4567. - Town Car`;
  }

  /**
   * Emergency/urgent notification
   * @param {Object} user - User details
   * @param {string} message - Emergency message
   * @returns {string} SMS message
   */
  emergencyNotification(user, message) {
    return `URGENT: ${message} Please contact us immediately at (555) 123-4567. - Town Car`;
  }

  /**
   * Custom message template
   * @param {Object} user - User details
   * @param {string} message - Custom message
   * @returns {string} SMS message
   */
  customMessage(user, message) {
    return `Hi ${user.firstName}, ${message} - Town Car`;
  }
}

module.exports = new SMSTemplates();
