/**
 * Mock Firebase Admin SDK for testing
 * Simulates FCM notifications without actual Firebase calls
 */

const mockMessages = [];

/**
 * Mock Firebase Messaging
 */
const mockMessaging = {
  send: jest.fn(async (message) => {
    const messageId = `mock_fcm_${Date.now()}_${Math.random().toString(36).substring(7)}`;

    mockMessages.push({
      id: messageId,
      message: message,
      timestamp: new Date(),
      status: 'sent',
    });

    return messageId;
  }),

  sendMulticast: jest.fn(async (message) => {
    const tokens = message.tokens || [];
    const responses = tokens.map((token, index) => ({
      success: true,
      messageId: `mock_fcm_${Date.now()}_${index}`,
    }));

    return {
      successCount: responses.length,
      failureCount: 0,
      responses: responses,
    };
  }),

  sendAll: jest.fn(async (messages) => {
    const responses = messages.map((msg, index) => ({
      success: true,
      messageId: `mock_fcm_${Date.now()}_${index}`,
    }));

    return {
      successCount: responses.length,
      failureCount: 0,
      responses: responses,
    };
  }),
};

/**
 * Mock Firebase Auth
 */
const mockAuth = {
  verifyIdToken: jest.fn(async (token) => {
    if (token === 'invalid_token') {
      throw new Error('Invalid token');
    }

    return {
      uid: 'mock_user_id',
      email: 'test@example.com',
      email_verified: true,
    };
  }),

  createUser: jest.fn(async (properties) => {
    return {
      uid: `mock_uid_${Date.now()}`,
      email: properties.email,
      displayName: properties.displayName,
      phoneNumber: properties.phoneNumber,
    };
  }),

  updateUser: jest.fn(async (uid, properties) => {
    return {
      uid: uid,
      ...properties,
    };
  }),

  deleteUser: jest.fn(async (uid) => {
    return { success: true };
  }),

  getUserByEmail: jest.fn(async (email) => {
    return {
      uid: 'mock_user_id',
      email: email,
      displayName: 'Mock User',
    };
  }),
};

/**
 * Mock Firebase Admin
 */
const mockAdmin = {
  messaging: () => mockMessaging,
  auth: () => mockAuth,

  initializeApp: jest.fn(() => ({
    name: 'mock-app',
  })),

  credential: {
    cert: jest.fn(() => ({})),
  },
};

/**
 * Helper to create mock FCM message
 */
function createMockFCMMessage(token, notification, data = {}) {
  return {
    token: token,
    notification: {
      title: notification.title,
      body: notification.body,
    },
    data: data,
    android: {
      priority: 'high',
    },
    apns: {
      payload: {
        aps: {
          sound: 'default',
        },
      },
    },
  };
}

/**
 * Helper to create mock multicast message
 */
function createMockMulticastMessage(tokens, notification, data = {}) {
  return {
    tokens: tokens,
    notification: {
      title: notification.title,
      body: notification.body,
    },
    data: data,
  };
}

/**
 * Simulate FCM send failure
 */
function simulateFCMFailure() {
  mockMessaging.send.mockRejectedValueOnce(
    new Error('Failed to send FCM message')
  );
}

/**
 * Simulate FCM invalid token
 */
function simulateFCMInvalidToken() {
  mockMessaging.send.mockRejectedValueOnce({
    code: 'messaging/invalid-registration-token',
    message: 'Invalid registration token',
  });
}

/**
 * Get all sent messages
 */
function getMockMessages() {
  return mockMessages;
}

/**
 * Clear sent messages
 */
function clearMockMessages() {
  mockMessages.length = 0;
}

/**
 * Reset all mocks
 */
function resetMockFirebase() {
  mockMessages.length = 0;
  jest.clearAllMocks();
}

module.exports = {
  mockAdmin,
  mockMessaging,
  mockAuth,
  createMockFCMMessage,
  createMockMulticastMessage,
  simulateFCMFailure,
  simulateFCMInvalidToken,
  getMockMessages,
  clearMockMessages,
  resetMockFirebase,
};
