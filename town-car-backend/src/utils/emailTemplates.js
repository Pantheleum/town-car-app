/**
 * Email templates for various notifications
 */

/**
 * Format date for emails
 * @param {Date} date - Date object
 * @returns {String} Formatted date
 */
const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

/**
 * Format currency
 * @param {Number} amount - Amount
 * @returns {String} Formatted currency
 */
const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
};

/**
 * Appointment confirmation email
 * @param {Object} appointment - Appointment details
 * @returns {Object} Email subject and HTML body
 */
exports.appointmentConfirmation = (appointment) => {
  const subject = `Appointment Confirmation - ${appointment.appointmentNumber}`;

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #2c3e50; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background-color: #f9f9f9; }
        .details { background-color: white; padding: 15px; margin: 15px 0; border-radius: 5px; }
        .detail-row { margin: 10px 0; }
        .label { font-weight: bold; color: #2c3e50; }
        .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
        .button { display: inline-block; padding: 12px 24px; background-color: #3498db; color: white; text-decoration: none; border-radius: 5px; margin: 15px 0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Town Car Service</h1>
          <h2>Appointment Confirmed</h2>
        </div>
        <div class="content">
          <p>Dear ${appointment.customer.firstName} ${appointment.customer.lastName},</p>
          <p>Your appointment has been confirmed. Here are the details:</p>

          <div class="details">
            <div class="detail-row">
              <span class="label">Appointment Number:</span> ${appointment.appointmentNumber}
            </div>
            <div class="detail-row">
              <span class="label">Date & Time:</span> ${formatDate(appointment.scheduledAt)}
            </div>
            <div class="detail-row">
              <span class="label">Vehicle:</span> ${appointment.vehicle.year} ${appointment.vehicle.make.name} ${appointment.vehicle.model.name}
            </div>
            <div class="detail-row">
              <span class="label">License Plate:</span> ${appointment.vehicle.licensePlate}
            </div>
            ${appointment.estimatedCost ? `
            <div class="detail-row">
              <span class="label">Estimated Cost:</span> ${formatCurrency(appointment.estimatedCost)}
            </div>
            ` : ''}
            ${appointment.estimatedDuration ? `
            <div class="detail-row">
              <span class="label">Estimated Duration:</span> ${appointment.estimatedDuration} minutes
            </div>
            ` : ''}
          </div>

          <p><strong>Services:</strong></p>
          <ul>
            ${appointment.services.map(s => `<li>${s.service.name} - ${formatCurrency(s.totalPrice)}</li>`).join('')}
          </ul>

          ${appointment.notes ? `<p><strong>Notes:</strong> ${appointment.notes}</p>` : ''}

          <div style="text-align: center;">
            <a href="${process.env.APP_URL}/appointments/${appointment.id}" class="button">View Appointment</a>
          </div>

          <p><strong>Important:</strong> Please arrive 10 minutes early and bring your vehicle registration.</p>
        </div>
        <div class="footer">
          <p>Town Car Service Center</p>
          <p>Need to reschedule? Contact us at ${process.env.SUPPORT_EMAIL || 'support@towncar.com'}</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return { subject, html };
};

/**
 * Appointment reminder email
 * @param {Object} appointment - Appointment details
 * @returns {Object} Email subject and HTML body
 */
exports.appointmentReminder = (appointment) => {
  const subject = `Reminder: Your appointment is tomorrow - ${appointment.appointmentNumber}`;

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #e74c3c; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background-color: #f9f9f9; }
        .details { background-color: white; padding: 15px; margin: 15px 0; border-radius: 5px; }
        .button { display: inline-block; padding: 12px 24px; background-color: #3498db; color: white; text-decoration: none; border-radius: 5px; margin: 15px 0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>⏰ Appointment Reminder</h1>
        </div>
        <div class="content">
          <p>Dear ${appointment.customer.firstName},</p>
          <p><strong>This is a reminder that you have an appointment scheduled for tomorrow:</strong></p>

          <div class="details">
            <p><strong>Date & Time:</strong> ${formatDate(appointment.scheduledAt)}</p>
            <p><strong>Vehicle:</strong> ${appointment.vehicle.year} ${appointment.vehicle.make.name} ${appointment.vehicle.model.name}</p>
            <p><strong>Appointment #:</strong> ${appointment.appointmentNumber}</p>
          </div>

          <div style="text-align: center;">
            <a href="${process.env.APP_URL}/appointments/${appointment.id}" class="button">View Details</a>
          </div>

          <p>If you need to reschedule or cancel, please contact us as soon as possible.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return { subject, html };
};

/**
 * Payment receipt email
 * @param {Object} payment - Payment details
 * @returns {Object} Email subject and HTML body
 */
exports.paymentReceipt = (payment) => {
  const subject = `Payment Receipt - ${payment.appointment.appointmentNumber}`;

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #27ae60; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background-color: #f9f9f9; }
        .receipt { background-color: white; padding: 20px; margin: 15px 0; border-radius: 5px; border: 2px solid #27ae60; }
        .total { font-size: 24px; font-weight: bold; color: #27ae60; margin: 20px 0; }
        table { width: 100%; border-collapse: collapse; margin: 15px 0; }
        th, td { padding: 10px; text-align: left; border-bottom: 1px solid #ddd; }
        th { background-color: #f2f2f2; font-weight: bold; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>✓ Payment Received</h1>
          <h2>Thank You!</h2>
        </div>
        <div class="content">
          <p>Dear ${payment.appointment.customer.firstName} ${payment.appointment.customer.lastName},</p>
          <p>We have received your payment. Here is your receipt:</p>

          <div class="receipt">
            <h3>Payment Receipt</h3>
            <p><strong>Receipt #:</strong> ${payment.id}</p>
            <p><strong>Date:</strong> ${formatDate(payment.paidAt || payment.createdAt)}</p>
            <p><strong>Appointment #:</strong> ${payment.appointment.appointmentNumber}</p>
            <p><strong>Payment Method:</strong> ${payment.method.replace('_', ' ')}</p>

            <table>
              <thead>
                <tr>
                  <th>Service</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                ${payment.appointment.services?.map(s => `
                  <tr>
                    <td>${s.service.name}</td>
                    <td>${formatCurrency(s.totalPrice)}</td>
                  </tr>
                `).join('') || ''}
              </tbody>
            </table>

            <p><strong>Subtotal:</strong> ${formatCurrency(payment.amount)}</p>
            ${payment.taxAmount ? `<p><strong>Tax:</strong> ${formatCurrency(payment.taxAmount)}</p>` : ''}
            <p class="total">Total Paid: ${formatCurrency(payment.totalAmount)}</p>
          </div>

          <p>If you have any questions about this payment, please contact us.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return { subject, html };
};

/**
 * Password reset email
 * @param {String} resetLink - Password reset link
 * @param {String} firstName - User first name
 * @returns {Object} Email subject and HTML body
 */
exports.passwordReset = (resetLink, firstName) => {
  const subject = 'Password Reset Request';

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #e67e22; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background-color: #f9f9f9; }
        .button { display: inline-block; padding: 12px 24px; background-color: #e67e22; color: white; text-decoration: none; border-radius: 5px; margin: 15px 0; }
        .warning { background-color: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 15px 0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Password Reset</h1>
        </div>
        <div class="content">
          <p>Dear ${firstName},</p>
          <p>We received a request to reset your password. Click the button below to create a new password:</p>

          <div style="text-align: center;">
            <a href="${resetLink}" class="button">Reset Password</a>
          </div>

          <p>Or copy and paste this link into your browser:</p>
          <p style="word-break: break-all; color: #3498db;">${resetLink}</p>

          <div class="warning">
            <p><strong>Security Notice:</strong></p>
            <ul>
              <li>This link will expire in 1 hour</li>
              <li>If you didn't request this, please ignore this email</li>
              <li>Your password will remain unchanged</li>
            </ul>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;

  return { subject, html };
};

/**
 * Welcome email for new users
 * @param {Object} user - User details
 * @returns {Object} Email subject and HTML body
 */
exports.welcomeEmail = (user) => {
  const subject = 'Welcome to Town Car Service!';

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #3498db; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background-color: #f9f9f9; }
        .button { display: inline-block; padding: 12px 24px; background-color: #3498db; color: white; text-decoration: none; border-radius: 5px; margin: 15px 0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Welcome to Town Car Service!</h1>
        </div>
        <div class="content">
          <p>Dear ${user.firstName},</p>
          <p>Thank you for registering with Town Car Service. We're excited to have you on board!</p>

          <p><strong>What you can do:</strong></p>
          <ul>
            <li>Book appointments for vehicle services</li>
            <li>Track your vehicle's service history</li>
            <li>Receive maintenance reminders</li>
            <li>Earn loyalty points on every service</li>
          </ul>

          <div style="text-align: center;">
            <a href="${process.env.APP_URL}/dashboard" class="button">Get Started</a>
          </div>

          <p>If you have any questions, feel free to contact our support team.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return { subject, html };
};

/**
 * Service completed email
 * @param {Object} appointment - Appointment details
 * @returns {Object} Email subject and HTML body
 */
exports.serviceCompleted = (appointment) => {
  const subject = `Service Completed - ${appointment.appointmentNumber}`;

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #27ae60; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background-color: #f9f9f9; }
        .button { display: inline-block; padding: 12px 24px; background-color: #f39c12; color: white; text-decoration: none; border-radius: 5px; margin: 15px 0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>✓ Service Completed</h1>
        </div>
        <div class="content">
          <p>Dear ${appointment.customer.firstName},</p>
          <p>Your vehicle service has been completed successfully!</p>

          <p><strong>Service Details:</strong></p>
          <p>Appointment #: ${appointment.appointmentNumber}</p>
          <p>Vehicle: ${appointment.vehicle.year} ${appointment.vehicle.make.name} ${appointment.vehicle.model.name}</p>
          <p>Completed: ${formatDate(appointment.completedAt)}</p>

          <p>We'd love to hear about your experience!</p>

          <div style="text-align: center;">
            <a href="${process.env.APP_URL}/appointments/${appointment.id}/review" class="button">Leave a Review</a>
          </div>

          <p>Thank you for choosing Town Car Service!</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return { subject, html };
};
