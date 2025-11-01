/**
 * Mock Twilio API for testing
 * Simulates SMS sending without actual Twilio calls
 */

const mockSentMessages = [];

/**
 * Mock Twilio Messages
 */
const mockMessages = {
  create: jest.fn(async (params) => {
    const message = {
      sid: `SM${Date.now()}${Math.random().toString(36).substring(7)}`,
      accountSid: 'AC_mock_account_sid',
      from: params.from,
      to: params.to,
      body: params.body,
      status: 'sent',
      direction: 'outbound-api',
      dateCreated: new Date(),
      dateSent: new Date(),
      dateUpdated: new Date(),
      price: '-0.00750',
      priceUnit: 'USD',
      errorCode: null,
      errorMessage: null,
    };

    mockSentMessages.push(message);
    return message;
  }),

  list: jest.fn(async (params) => {
    return mockSentMessages.filter(msg => {
      if (params.to && msg.to !== params.to) return false;
      if (params.from && msg.from !== params.from) return false;
      return true;
    });
  }),

  fetch: jest.fn(async (sid) => {
    const message = mockSentMessages.find(msg => msg.sid === sid);
    if (!message) {
      throw new Error('Message not found');
    }
    return message;
  }),
};

/**
 * Mock Twilio Client
 */
const mockTwilioClient = {
  messages: mockMessages,
};

/**
 * Mock Twilio Constructor
 */
const mockTwilio = jest.fn(() => mockTwilioClient);

/**
 * Helper to create valid phone number
 */
function createMockPhoneNumber(countryCode = '+1') {
  const number = Math.floor(Math.random() * 9000000000) + 1000000000;
  return `${countryCode}${number}`;
}

/**
 * Simulate SMS send failure
 */
function simulateSMSFailure(errorCode = 21614) {
  const errorMessages = {
    21211: "'To' number is not a valid mobile number",
    21408: 'Permission to send an SMS has not been enabled for the region',
    21610: 'Attempt to send to unsubscribed recipient',
    21614: "'To' number is not a valid mobile number",
    30003: 'Unreachable destination handset',
    30005: 'Unknown destination handset',
    30006: 'Landline or unreachable carrier',
  };

  mockMessages.create.mockRejectedValueOnce({
    status: 400,
    code: errorCode,
    message: errorMessages[errorCode] || 'Unknown error',
    moreInfo: `https://www.twilio.com/docs/errors/${errorCode}`,
  });
}

/**
 * Simulate SMS delivery failure
 */
function simulateSMSDeliveryFailure() {
  mockMessages.create.mockResolvedValueOnce({
    sid: `SM${Date.now()}`,
    status: 'failed',
    errorCode: 30003,
    errorMessage: 'Unreachable destination handset',
  });
}

/**
 * Simulate SMS queued (not immediately sent)
 */
function simulateSMSQueued() {
  mockMessages.create.mockResolvedValueOnce({
    sid: `SM${Date.now()}`,
    status: 'queued',
    dateSent: null,
  });
}

/**
 * Get all sent messages
 */
function getMockSentMessages() {
  return mockSentMessages;
}

/**
 * Clear sent messages
 */
function clearMockSentMessages() {
  mockSentMessages.length = 0;
}

/**
 * Find message by recipient
 */
function findMessageByRecipient(phoneNumber) {
  return mockSentMessages.find(msg => msg.to === phoneNumber);
}

/**
 * Verify SMS was sent
 */
function verifySmsSent(to, bodyContains) {
  const message = mockSentMessages.find(msg => {
    if (msg.to !== to) return false;
    if (bodyContains && !msg.body.includes(bodyContains)) return false;
    return true;
  });

  return message !== undefined;
}

/**
 * Reset all mocks
 */
function resetMockTwilio() {
  mockSentMessages.length = 0;
  jest.clearAllMocks();
}

/**
 * Mock verification service
 */
const mockVerify = {
  services: jest.fn(() => ({
    verifications: {
      create: jest.fn(async (params) => ({
        sid: `VE${Date.now()}`,
        serviceSid: 'VA_mock_service_sid',
        accountSid: 'AC_mock_account_sid',
        to: params.to,
        channel: params.channel || 'sms',
        status: 'pending',
        valid: false,
        dateCreated: new Date(),
        dateUpdated: new Date(),
      })),
    },
    verificationChecks: {
      create: jest.fn(async (params) => ({
        sid: `VE${Date.now()}`,
        serviceSid: 'VA_mock_service_sid',
        accountSid: 'AC_mock_account_sid',
        to: params.to,
        channel: 'sms',
        status: params.code === '123456' ? 'approved' : 'denied',
        valid: params.code === '123456',
        dateCreated: new Date(),
        dateUpdated: new Date(),
      })),
    },
  })),
};

// Add verify to mock client
mockTwilioClient.verify = mockVerify;

module.exports = {
  mockTwilio,
  mockTwilioClient,
  mockMessages,
  mockVerify,
  createMockPhoneNumber,
  simulateSMSFailure,
  simulateSMSDeliveryFailure,
  simulateSMSQueued,
  getMockSentMessages,
  clearMockSentMessages,
  findMessageByRecipient,
  verifySmsSent,
  resetMockTwilio,
};
