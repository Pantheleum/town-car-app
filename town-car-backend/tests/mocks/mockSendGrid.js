/**
 * Mock SendGrid API for testing
 * Simulates email sending without actual SendGrid calls
 */

const mockSentEmails = [];

/**
 * Mock SendGrid Mail Send
 */
const mockMailService = {
  send: jest.fn(async (msg) => {
    const email = {
      messageId: `mock_${Date.now()}_${Math.random().toString(36).substring(7)}`,
      to: msg.to,
      from: msg.from,
      subject: msg.subject,
      text: msg.text,
      html: msg.html,
      templateId: msg.templateId,
      dynamicTemplateData: msg.dynamicTemplateData,
      status: 202,
      timestamp: new Date(),
    };

    mockSentEmails.push(email);

    return [
      {
        statusCode: 202,
        headers: {
          'x-message-id': email.messageId,
        },
      },
      {},
    ];
  }),

  sendMultiple: jest.fn(async (msg) => {
    const emails = [];
    const recipients = Array.isArray(msg.to) ? msg.to : [msg.to];

    recipients.forEach(recipient => {
      const email = {
        messageId: `mock_${Date.now()}_${Math.random().toString(36).substring(7)}`,
        to: recipient,
        from: msg.from,
        subject: msg.subject,
        text: msg.text,
        html: msg.html,
        status: 202,
        timestamp: new Date(),
      };

      emails.push(email);
      mockSentEmails.push(email);
    });

    return [
      {
        statusCode: 202,
      },
      {},
    ];
  }),

  setApiKey: jest.fn((apiKey) => {
    // Mock API key setting
  }),
};

/**
 * Mock SendGrid Client
 */
const mockSendGrid = mockMailService;
mockSendGrid.setApiKey = mockMailService.setApiKey;

/**
 * Helper to create mock email
 */
function createMockEmail(options) {
  return {
    to: options.to || 'recipient@example.com',
    from: options.from || 'sender@towncar.com',
    subject: options.subject || 'Test Email',
    text: options.text || 'Test email content',
    html: options.html || '<p>Test email content</p>',
  };
}

/**
 * Helper to create template email
 */
function createMockTemplateEmail(options) {
  return {
    to: options.to || 'recipient@example.com',
    from: options.from || 'sender@towncar.com',
    templateId: options.templateId || 'd-1234567890',
    dynamicTemplateData: options.data || {},
  };
}

/**
 * Simulate email send failure
 */
function simulateEmailFailure(errorCode = 400) {
  const errorMessages = {
    400: 'Bad Request',
    401: 'Unauthorized - Invalid API Key',
    403: 'Forbidden',
    413: 'Payload Too Large',
    429: 'Too Many Requests',
    500: 'Internal Server Error',
    503: 'Service Unavailable',
  };

  mockMailService.send.mockRejectedValueOnce({
    code: errorCode,
    message: errorMessages[errorCode] || 'Unknown error',
    response: {
      statusCode: errorCode,
      body: {
        errors: [
          {
            message: errorMessages[errorCode],
            field: null,
            help: null,
          },
        ],
      },
    },
  });
}

/**
 * Simulate rate limit error
 */
function simulateRateLimitError() {
  simulateEmailFailure(429);
}

/**
 * Simulate invalid API key
 */
function simulateInvalidApiKey() {
  simulateEmailFailure(401);
}

/**
 * Get all sent emails
 */
function getMockSentEmails() {
  return mockSentEmails;
}

/**
 * Clear sent emails
 */
function clearMockSentEmails() {
  mockSentEmails.length = 0;
}

/**
 * Find email by recipient
 */
function findEmailByRecipient(email) {
  return mockSentEmails.find(msg => {
    if (typeof msg.to === 'string') {
      return msg.to === email;
    } else if (Array.isArray(msg.to)) {
      return msg.to.some(recipient => recipient === email || recipient.email === email);
    } else if (typeof msg.to === 'object') {
      return msg.to.email === email;
    }
    return false;
  });
}

/**
 * Find email by subject
 */
function findEmailBySubject(subject) {
  return mockSentEmails.find(msg => msg.subject === subject);
}

/**
 * Verify email was sent
 */
function verifyEmailSent(to, subjectContains = null) {
  const email = mockSentEmails.find(msg => {
    const toMatch = typeof msg.to === 'string' ? msg.to === to : msg.to.email === to;
    if (!toMatch) return false;
    if (subjectContains && !msg.subject.includes(subjectContains)) return false;
    return true;
  });

  return email !== undefined;
}

/**
 * Verify template email was sent
 */
function verifyTemplateEmailSent(to, templateId) {
  const email = mockSentEmails.find(msg => {
    const toMatch = typeof msg.to === 'string' ? msg.to === to : msg.to.email === to;
    if (!toMatch) return false;
    if (msg.templateId !== templateId) return false;
    return true;
  });

  return email !== undefined;
}

/**
 * Reset all mocks
 */
function resetMockSendGrid() {
  mockSentEmails.length = 0;
  jest.clearAllMocks();
}

/**
 * Mock email templates
 */
const mockEmailTemplates = {
  WELCOME: 'd-welcome-template-123',
  APPOINTMENT_CONFIRMATION: 'd-appointment-confirmation-456',
  APPOINTMENT_REMINDER: 'd-appointment-reminder-789',
  PAYMENT_RECEIPT: 'd-payment-receipt-012',
  PASSWORD_RESET: 'd-password-reset-345',
};

module.exports = {
  mockSendGrid,
  mockMailService,
  mockEmailTemplates,
  createMockEmail,
  createMockTemplateEmail,
  simulateEmailFailure,
  simulateRateLimitError,
  simulateInvalidApiKey,
  getMockSentEmails,
  clearMockSentEmails,
  findEmailByRecipient,
  findEmailBySubject,
  verifyEmailSent,
  verifyTemplateEmailSent,
  resetMockSendGrid,
};
