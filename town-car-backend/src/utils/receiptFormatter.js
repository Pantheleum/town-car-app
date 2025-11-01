/**
 * Receipt Formatter Utility
 * Formats payment data into receipt format
 */

/**
 * Format payment as receipt
 * @param {Object} payment - Payment object with relations
 * @returns {Object} Formatted receipt
 */
function formatReceipt(payment) {
  if (!payment || !payment.appointment) {
    throw new Error('Invalid payment data for receipt generation');
  }

  const { appointment } = payment;

  return {
    // Receipt identification
    receiptNumber: generateReceiptNumber(payment.id),
    date: payment.paidAt || payment.transactionDate,

    // Customer information
    customer: {
      name: `${appointment.customer.firstName} ${appointment.customer.lastName}`,
      email: appointment.customer.email,
      phone: appointment.customer.phone || 'N/A',
    },

    // Vehicle information
    vehicle: {
      make: appointment.vehicle.make.name,
      model: appointment.vehicle.model.name,
      year: appointment.vehicle.year,
      licensePlate: appointment.vehicle.licensePlate,
      color: appointment.vehicle.color || 'N/A',
    },

    // Service details
    services: appointment.services.map(as => ({
      name: as.service.name,
      description: as.service.description || '',
      quantity: as.quantity,
      unitPrice: Number(as.unitPrice),
      discount: Number(as.discount || 0),
      totalPrice: Number(as.totalPrice),
    })),

    // Appointment details
    appointment: {
      number: appointment.appointmentNumber,
      scheduledAt: appointment.scheduledAt,
      completedAt: appointment.completedAt,
      status: appointment.status,
    },

    // Payment breakdown
    payment: {
      subtotal: Number(payment.amount),
      tax: Number(payment.taxAmount || 0),
      discount: calculateTotalDiscount(appointment.services),
      total: Number(payment.totalAmount),
      method: formatPaymentMethod(payment.method),
      status: payment.status,
      transactionId: payment.stripePaymentId,
      currency: payment.currency,
    },

    // Additional information
    notes: payment.notes || '',

    // Company information (you can customize this)
    company: {
      name: 'Town Car Service',
      address: '123 Main Street',
      city: 'Your City, State 12345',
      phone: '(555) 123-4567',
      email: 'support@towncarservice.com',
      website: 'www.towncarservice.com',
    },

    // Generated timestamp
    generatedAt: new Date(),
  };
}

/**
 * Generate receipt number from payment ID
 * @param {string} paymentId - Payment UUID
 * @returns {string} Receipt number
 */
function generateReceiptNumber(paymentId) {
  const timestamp = Date.now().toString().slice(-6);
  const idPart = paymentId.replace(/-/g, '').substring(0, 8).toUpperCase();
  return `REC-${timestamp}-${idPart}`;
}

/**
 * Calculate total discount from services
 * @param {Array} services - Appointment services
 * @returns {number} Total discount amount
 */
function calculateTotalDiscount(services) {
  return services.reduce((total, service) => {
    return total + Number(service.discount || 0);
  }, 0);
}

/**
 * Format payment method for display
 * @param {string} method - Payment method enum
 * @returns {string} Formatted payment method
 */
function formatPaymentMethod(method) {
  const methodMap = {
    CREDIT_CARD: 'Credit Card',
    DEBIT_CARD: 'Debit Card',
    CASH: 'Cash',
    BANK_TRANSFER: 'Bank Transfer',
    MOBILE_PAYMENT: 'Mobile Payment',
    LOYALTY_POINTS: 'Loyalty Points',
  };

  return methodMap[method] || method;
}

/**
 * Format receipt for email (HTML)
 * @param {Object} receipt - Receipt object
 * @returns {string} HTML formatted receipt
 */
function formatReceiptForEmail(receipt) {
  return `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; }
    .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 20px; margin-bottom: 20px; }
    .company-name { font-size: 24px; font-weight: bold; color: #333; }
    .receipt-number { font-size: 18px; color: #666; margin-top: 10px; }
    .section { margin: 20px 0; }
    .section-title { font-size: 16px; font-weight: bold; color: #333; margin-bottom: 10px; border-bottom: 1px solid #ddd; padding-bottom: 5px; }
    .info-row { display: flex; justify-content: space-between; padding: 5px 0; }
    .info-label { color: #666; }
    .info-value { font-weight: bold; }
    .services-table { width: 100%; border-collapse: collapse; margin: 10px 0; }
    .services-table th { background-color: #f5f5f5; padding: 10px; text-align: left; border-bottom: 2px solid #ddd; }
    .services-table td { padding: 10px; border-bottom: 1px solid #eee; }
    .total-section { margin-top: 20px; text-align: right; }
    .total-row { display: flex; justify-content: flex-end; padding: 5px 0; }
    .total-label { margin-right: 50px; color: #666; }
    .total-value { font-weight: bold; min-width: 100px; text-align: right; }
    .grand-total { font-size: 18px; color: #333; border-top: 2px solid #333; padding-top: 10px; margin-top: 10px; }
    .footer { text-align: center; margin-top: 40px; padding-top: 20px; border-top: 1px solid #ddd; color: #666; font-size: 12px; }
  </style>
</head>
<body>
  <div class="header">
    <div class="company-name">${receipt.company.name}</div>
    <div>${receipt.company.address}</div>
    <div>${receipt.company.city}</div>
    <div>Phone: ${receipt.company.phone} | Email: ${receipt.company.email}</div>
    <div class="receipt-number">Receipt #${receipt.receiptNumber}</div>
    <div>Date: ${new Date(receipt.date).toLocaleDateString()}</div>
  </div>

  <div class="section">
    <div class="section-title">Customer Information</div>
    <div class="info-row">
      <span class="info-label">Name:</span>
      <span class="info-value">${receipt.customer.name}</span>
    </div>
    <div class="info-row">
      <span class="info-label">Email:</span>
      <span class="info-value">${receipt.customer.email}</span>
    </div>
    <div class="info-row">
      <span class="info-label">Phone:</span>
      <span class="info-value">${receipt.customer.phone}</span>
    </div>
  </div>

  <div class="section">
    <div class="section-title">Vehicle Information</div>
    <div class="info-row">
      <span class="info-label">Vehicle:</span>
      <span class="info-value">${receipt.vehicle.year} ${receipt.vehicle.make} ${receipt.vehicle.model}</span>
    </div>
    <div class="info-row">
      <span class="info-label">License Plate:</span>
      <span class="info-value">${receipt.vehicle.licensePlate}</span>
    </div>
    <div class="info-row">
      <span class="info-label">Color:</span>
      <span class="info-value">${receipt.vehicle.color}</span>
    </div>
  </div>

  <div class="section">
    <div class="section-title">Services Provided</div>
    <table class="services-table">
      <thead>
        <tr>
          <th>Service</th>
          <th>Quantity</th>
          <th>Unit Price</th>
          <th>Total</th>
        </tr>
      </thead>
      <tbody>
        ${receipt.services.map(service => `
          <tr>
            <td>${service.name}</td>
            <td>${service.quantity}</td>
            <td>$${service.unitPrice.toFixed(2)}</td>
            <td>$${service.totalPrice.toFixed(2)}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  </div>

  <div class="total-section">
    <div class="total-row">
      <span class="total-label">Subtotal:</span>
      <span class="total-value">$${receipt.payment.subtotal.toFixed(2)}</span>
    </div>
    ${receipt.payment.discount > 0 ? `
    <div class="total-row">
      <span class="total-label">Discount:</span>
      <span class="total-value">-$${receipt.payment.discount.toFixed(2)}</span>
    </div>
    ` : ''}
    <div class="total-row">
      <span class="total-label">Tax:</span>
      <span class="total-value">$${receipt.payment.tax.toFixed(2)}</span>
    </div>
    <div class="total-row grand-total">
      <span class="total-label">Total:</span>
      <span class="total-value">$${receipt.payment.total.toFixed(2)}</span>
    </div>
  </div>

  <div class="section">
    <div class="section-title">Payment Information</div>
    <div class="info-row">
      <span class="info-label">Payment Method:</span>
      <span class="info-value">${receipt.payment.method}</span>
    </div>
    <div class="info-row">
      <span class="info-label">Transaction ID:</span>
      <span class="info-value">${receipt.payment.transactionId}</span>
    </div>
    <div class="info-row">
      <span class="info-label">Status:</span>
      <span class="info-value">${receipt.payment.status}</span>
    </div>
  </div>

  <div class="footer">
    <p>Thank you for choosing ${receipt.company.name}!</p>
    <p>If you have any questions about this receipt, please contact us at ${receipt.company.email}</p>
  </div>
</body>
</html>
  `;
}

/**
 * Format receipt for printing (plain text)
 * @param {Object} receipt - Receipt object
 * @returns {string} Plain text formatted receipt
 */
function formatReceiptForPrint(receipt) {
  const width = 60;
  const line = '='.repeat(width);
  const separator = '-'.repeat(width);

  let output = '';

  // Header
  output += centerText(receipt.company.name, width) + '\n';
  output += centerText(receipt.company.address, width) + '\n';
  output += centerText(receipt.company.city, width) + '\n';
  output += centerText(`Phone: ${receipt.company.phone}`, width) + '\n';
  output += line + '\n';
  output += centerText(`RECEIPT #${receipt.receiptNumber}`, width) + '\n';
  output += centerText(new Date(receipt.date).toLocaleString(), width) + '\n';
  output += line + '\n\n';

  // Customer
  output += 'CUSTOMER INFORMATION\n';
  output += separator + '\n';
  output += `Name: ${receipt.customer.name}\n`;
  output += `Email: ${receipt.customer.email}\n`;
  output += `Phone: ${receipt.customer.phone}\n\n`;

  // Vehicle
  output += 'VEHICLE INFORMATION\n';
  output += separator + '\n';
  output += `Vehicle: ${receipt.vehicle.year} ${receipt.vehicle.make} ${receipt.vehicle.model}\n`;
  output += `License Plate: ${receipt.vehicle.licensePlate}\n`;
  output += `Color: ${receipt.vehicle.color}\n\n`;

  // Services
  output += 'SERVICES PROVIDED\n';
  output += separator + '\n';
  receipt.services.forEach(service => {
    output += `${service.name}\n`;
    output += `  Qty: ${service.quantity} x $${service.unitPrice.toFixed(2)} = $${service.totalPrice.toFixed(2)}\n`;
  });
  output += separator + '\n\n';

  // Totals
  output += rightAlign(`Subtotal: $${receipt.payment.subtotal.toFixed(2)}`, width) + '\n';
  if (receipt.payment.discount > 0) {
    output += rightAlign(`Discount: -$${receipt.payment.discount.toFixed(2)}`, width) + '\n';
  }
  output += rightAlign(`Tax: $${receipt.payment.tax.toFixed(2)}`, width) + '\n';
  output += separator + '\n';
  output += rightAlign(`TOTAL: $${receipt.payment.total.toFixed(2)}`, width) + '\n';
  output += line + '\n\n';

  // Payment info
  output += `Payment Method: ${receipt.payment.method}\n`;
  output += `Transaction ID: ${receipt.payment.transactionId}\n`;
  output += `Status: ${receipt.payment.status}\n\n`;

  // Footer
  output += line + '\n';
  output += centerText('Thank you for your business!', width) + '\n';
  output += line + '\n';

  return output;
}

/**
 * Center text within given width
 * @param {string} text - Text to center
 * @param {number} width - Total width
 * @returns {string} Centered text
 */
function centerText(text, width) {
  const padding = Math.max(0, Math.floor((width - text.length) / 2));
  return ' '.repeat(padding) + text;
}

/**
 * Right align text within given width
 * @param {string} text - Text to align
 * @param {number} width - Total width
 * @returns {string} Right aligned text
 */
function rightAlign(text, width) {
  const padding = Math.max(0, width - text.length);
  return ' '.repeat(padding) + text;
}

module.exports = {
  formatReceipt,
  generateReceiptNumber,
  formatReceiptForEmail,
  formatReceiptForPrint,
  formatPaymentMethod,
};
