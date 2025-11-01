/**
 * Email HTML Templates
 *
 * Provides HTML email templates for various use cases.
 */

class EmailTemplates {
  /**
   * Get base email template wrapper
   * @param {string} content - Email content
   * @returns {string} Complete HTML email
   */
  getBaseTemplate(content) {
    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; background-color: #f4f4f4; }
    .container { max-width: 600px; margin: 20px auto; background: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
    .header { background: linear-gradient(135deg, #1976D2 0%, #1565C0 100%); color: #ffffff; padding: 30px; text-align: center; }
    .header h1 { margin: 0; font-size: 28px; }
    .content { padding: 30px; }
    .button { display: inline-block; padding: 12px 30px; background: #1976D2; color: #ffffff !important; text-decoration: none; border-radius: 5px; margin: 20px 0; }
    .button:hover { background: #1565C0; }
    .footer { background: #f8f9fa; padding: 20px; text-align: center; font-size: 12px; color: #666; }
    .divider { border-top: 1px solid #e0e0e0; margin: 20px 0; }
    table { width: 100%; border-collapse: collapse; margin: 15px 0; }
    th, td { padding: 10px; text-align: left; border-bottom: 1px solid #e0e0e0; }
    th { background: #f8f9fa; font-weight: 600; }
    .highlight { background: #fff3cd; padding: 15px; border-left: 4px solid #ffc107; margin: 15px 0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🚗 Town Car</h1>
    </div>
    <div class="content">
      ${content}
    </div>
    <div class="footer">
      <p><strong>Town Car Service Center</strong></p>
      <p>123 Main Street, City, State 12345</p>
      <p>Phone: (555) 123-4567 | Email: support@towncar.com</p>
      <p>&copy; ${new Date().getFullYear()} Town Car. All rights reserved.</p>
    </div>
  </div>
</body>
</html>`;
  }

  /**
   * Welcome email for new users
   * @param {Object} user - User details
   * @returns {Object} Email subject and HTML
   */
  welcomeEmail(user) {
    const content = `
      <h2>Welcome to Town Car, ${user.firstName}! 🎉</h2>
      <p>We're thrilled to have you join our community of satisfied customers.</p>
      <p>At Town Car, we provide top-quality auto maintenance and repair services to keep your vehicle running smoothly.</p>

      <div class="highlight">
        <strong>Get Started:</strong>
        <ul>
          <li>Book your first appointment</li>
          <li>Browse our services</li>
          <li>Check your vehicle maintenance schedule</li>
        </ul>
      </div>

      <p style="text-align: center;">
        <a href="${process.env.FRONTEND_URL}/services" class="button">Explore Services</a>
      </p>

      <div class="divider"></div>
      <p>If you have any questions, our support team is here to help!</p>
    `;

    return {
      subject: 'Welcome to Town Car! 🚗',
      html: this.getBaseTemplate(content),
      text: `Welcome to Town Car, ${user.firstName}! We're excited to service your vehicle.`,
    };
  }

  /**
   * Appointment confirmation email
   * @param {Object} appointment - Appointment details
   * @param {Object} user - User details
   * @returns {Object} Email subject and HTML
   */
  appointmentConfirmationEmail(appointment, user) {
    const date = new Date(appointment.scheduledAt).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
    const time = new Date(appointment.scheduledAt).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });

    const content = `
      <h2>Appointment Confirmed! ✅</h2>
      <p>Hi ${user.firstName},</p>
      <p>Your appointment has been successfully scheduled.</p>

      <table>
        <tr><th>Service</th><td>${appointment.service?.name || 'Service'}</td></tr>
        <tr><th>Date</th><td>${date}</td></tr>
        <tr><th>Time</th><td>${time}</td></tr>
        <tr><th>Location</th><td>Town Car Service Center<br>123 Main Street, City, State</td></tr>
        <tr><th>Estimated Duration</th><td>${appointment.service?.estimatedDuration || '1-2'} hours</td></tr>
        <tr><th>Price</th><td>$${appointment.totalPrice || appointment.service?.price || '0.00'}</td></tr>
      </table>

      <div class="highlight">
        <strong>What to Bring:</strong>
        <ul>
          <li>Vehicle registration</li>
          <li>Driver's license</li>
          <li>Previous service records (if available)</li>
        </ul>
      </div>

      <p style="text-align: center;">
        <a href="${process.env.FRONTEND_URL}/appointments/${appointment.id}" class="button">View Appointment</a>
      </p>

      <p>Need to make changes? Contact us at (555) 123-4567 or reply to this email.</p>
    `;

    return {
      subject: `Appointment Confirmed - ${date}`,
      html: this.getBaseTemplate(content),
      text: `Your appointment for ${appointment.service?.name} is confirmed for ${date} at ${time}.`,
    };
  }

  /**
   * Payment receipt email
   * @param {Object} payment - Payment details
   * @param {Object} user - User details
   * @param {Object} appointment - Appointment details
   * @returns {Object} Email subject and HTML
   */
  paymentReceiptEmail(payment, user, appointment) {
    const content = `
      <h2>Payment Receipt 💳</h2>
      <p>Hi ${user.firstName},</p>
      <p>Thank you for your payment! Here's your receipt:</p>

      <table>
        <tr><th>Receipt Number</th><td>#${payment.id}</td></tr>
        <tr><th>Date</th><td>${new Date(payment.paidAt || payment.createdAt).toLocaleDateString()}</td></tr>
        <tr><th>Service</th><td>${appointment.service?.name || 'Service'}</td></tr>
        <tr><th>Amount Paid</th><td>$${payment.amount}</td></tr>
        <tr><th>Payment Method</th><td>${payment.paymentMethod || 'Card'}</td></tr>
        <tr><th>Status</th><td style="color: #4caf50; font-weight: bold;">PAID</td></tr>
      </table>

      <div class="highlight">
        <p><strong>Questions about this charge?</strong></p>
        <p>Contact our billing department at billing@towncar.com or call (555) 123-4567.</p>
      </div>

      <p style="text-align: center;">
        <a href="${process.env.FRONTEND_URL}/receipts/${payment.id}" class="button">Download Receipt</a>
      </p>

      <p>This receipt has been sent to your email address on file.</p>
    `;

    return {
      subject: `Payment Receipt - Town Car #${payment.id}`,
      html: this.getBaseTemplate(content),
      text: `Payment received: $${payment.amount}. Receipt #${payment.id}`,
    };
  }

  /**
   * Password reset email
   * @param {Object} user - User details
   * @param {string} resetLink - Password reset link
   * @returns {Object} Email subject and HTML
   */
  passwordResetEmail(user, resetLink) {
    const content = `
      <h2>Password Reset Request 🔒</h2>
      <p>Hi ${user.firstName},</p>
      <p>We received a request to reset your password for your Town Car account.</p>

      <div class="highlight">
        <p><strong>Security Notice:</strong></p>
        <p>This link expires in 1 hour. If you didn't request this, please ignore this email.</p>
      </div>

      <p style="text-align: center;">
        <a href="${resetLink}" class="button">Reset Password</a>
      </p>

      <p>Or copy and paste this link into your browser:</p>
      <p style="word-break: break-all; color: #666; font-size: 12px;">${resetLink}</p>

      <div class="divider"></div>
      <p><strong>Didn't request this?</strong></p>
      <p>If you didn't request a password reset, your account may be at risk. Please contact us immediately at support@towncar.com.</p>
    `;

    return {
      subject: 'Password Reset Request - Town Car',
      html: this.getBaseTemplate(content),
      text: `Reset your password: ${resetLink}`,
    };
  }

  /**
   * Appointment reminder email
   * @param {Object} appointment - Appointment details
   * @param {Object} user - User details
   * @returns {Object} Email subject and HTML
   */
  appointmentReminderEmail(appointment, user) {
    const date = new Date(appointment.scheduledAt).toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
    });
    const time = new Date(appointment.scheduledAt).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });

    const content = `
      <h2>Appointment Reminder 📅</h2>
      <p>Hi ${user.firstName},</p>
      <p>This is a friendly reminder about your upcoming appointment:</p>

      <table>
        <tr><th>Service</th><td>${appointment.service?.name || 'Service'}</td></tr>
        <tr><th>Date</th><td>${date}</td></tr>
        <tr><th>Time</th><td>${time}</td></tr>
        <tr><th>Location</th><td>Town Car Service Center</td></tr>
      </table>

      <p style="text-align: center;">
        <a href="${process.env.FRONTEND_URL}/appointments/${appointment.id}" class="button">View Details</a>
      </p>

      <p>See you soon! If you need to reschedule, please contact us at (555) 123-4567.</p>
    `;

    return {
      subject: `Appointment Reminder - Tomorrow at ${time}`,
      html: this.getBaseTemplate(content),
      text: `Reminder: Your appointment is tomorrow at ${time}.`,
    };
  }

  /**
   * Service completed email
   * @param {Object} appointment - Appointment details
   * @param {Object} user - User details
   * @returns {Object} Email subject and HTML
   */
  serviceCompletedEmail(appointment, user) {
    const content = `
      <h2>Your Vehicle is Ready! 🎉</h2>
      <p>Hi ${user.firstName},</p>
      <p>Great news! We've completed the service on your vehicle.</p>

      <table>
        <tr><th>Service</th><td>${appointment.service?.name || 'Service'}</td></tr>
        <tr><th>Completed</th><td>${new Date().toLocaleDateString()}</td></tr>
        <tr><th>Total</th><td>$${appointment.totalPrice}</td></tr>
      </table>

      <div class="highlight">
        <p><strong>Pickup Information:</strong></p>
        <p>Your vehicle is ready for pickup at Town Car Service Center.</p>
        <p>Hours: Monday-Saturday, 8:00 AM - 6:00 PM</p>
      </div>

      <p>Thank you for choosing Town Car! We hope to see you again soon.</p>

      <p style="text-align: center;">
        <a href="${process.env.FRONTEND_URL}/feedback/${appointment.id}" class="button">Leave Feedback</a>
      </p>
    `;

    return {
      subject: 'Your Vehicle is Ready for Pickup! 🚗',
      html: this.getBaseTemplate(content),
      text: `Your vehicle is ready for pickup! Total: $${appointment.totalPrice}`,
    };
  }

  /**
   * Generic notification email
   * @param {string} title - Email title
   * @param {string} message - Email message
   * @param {Object} user - User details
   * @returns {Object} Email subject and HTML
   */
  notificationEmail(title, message, user) {
    const content = `
      <h2>${title}</h2>
      <p>Hi ${user.firstName},</p>
      <p>${message}</p>
      <p>If you have any questions, please don't hesitate to contact us.</p>
    `;

    return {
      subject: title,
      html: this.getBaseTemplate(content),
      text: message,
    };
  }
}

module.exports = new EmailTemplates();
