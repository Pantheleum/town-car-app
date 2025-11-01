/**
 * Mock Stripe API for testing
 * Simulates Stripe payment processing without actual API calls
 */

const mockPaymentIntents = new Map();
const mockCharges = new Map();

/**
 * Mock Stripe Payment Intent Creation
 */
const mockStripePaymentIntents = {
  create: jest.fn(async (params) => {
    const paymentIntent = {
      id: `pi_mock_${Date.now()}`,
      object: 'payment_intent',
      amount: params.amount,
      currency: params.currency || 'usd',
      status: 'requires_payment_method',
      client_secret: `pi_mock_${Date.now()}_secret_${Math.random().toString(36).substring(7)}`,
      created: Math.floor(Date.now() / 1000),
      payment_method_types: params.payment_method_types || ['card'],
      metadata: params.metadata || {},
      description: params.description || '',
    };

    mockPaymentIntents.set(paymentIntent.id, paymentIntent);
    return paymentIntent;
  }),

  retrieve: jest.fn(async (id) => {
    const paymentIntent = mockPaymentIntents.get(id);
    if (!paymentIntent) {
      throw new Error('No such payment_intent: ' + id);
    }
    return paymentIntent;
  }),

  update: jest.fn(async (id, params) => {
    const paymentIntent = mockPaymentIntents.get(id);
    if (!paymentIntent) {
      throw new Error('No such payment_intent: ' + id);
    }

    Object.assign(paymentIntent, params);
    mockPaymentIntents.set(id, paymentIntent);
    return paymentIntent;
  }),

  confirm: jest.fn(async (id, params) => {
    const paymentIntent = mockPaymentIntents.get(id);
    if (!paymentIntent) {
      throw new Error('No such payment_intent: ' + id);
    }

    // Simulate successful payment
    paymentIntent.status = 'succeeded';
    paymentIntent.charges = {
      data: [{
        id: `ch_mock_${Date.now()}`,
        amount: paymentIntent.amount,
        status: 'succeeded',
      }],
    };

    mockPaymentIntents.set(id, paymentIntent);
    return paymentIntent;
  }),

  cancel: jest.fn(async (id) => {
    const paymentIntent = mockPaymentIntents.get(id);
    if (!paymentIntent) {
      throw new Error('No such payment_intent: ' + id);
    }

    paymentIntent.status = 'canceled';
    mockPaymentIntents.set(id, paymentIntent);
    return paymentIntent;
  }),
};

/**
 * Mock Stripe Charges
 */
const mockStripeCharges = {
  retrieve: jest.fn(async (id) => {
    const charge = mockCharges.get(id);
    if (!charge) {
      throw new Error('No such charge: ' + id);
    }
    return charge;
  }),

  create: jest.fn(async (params) => {
    const charge = {
      id: `ch_mock_${Date.now()}`,
      object: 'charge',
      amount: params.amount,
      currency: params.currency || 'usd',
      status: 'succeeded',
      paid: true,
      receipt_url: `https://pay.stripe.com/receipts/mock_${Date.now()}`,
      created: Math.floor(Date.now() / 1000),
    };

    mockCharges.set(charge.id, charge);
    return charge;
  }),
};

/**
 * Mock Stripe Refunds
 */
const mockStripeRefunds = {
  create: jest.fn(async (params) => {
    return {
      id: `re_mock_${Date.now()}`,
      object: 'refund',
      amount: params.amount,
      charge: params.charge,
      currency: 'usd',
      status: 'succeeded',
      created: Math.floor(Date.now() / 1000),
    };
  }),
};

/**
 * Mock Stripe Customers
 */
const mockStripeCustomers = {
  create: jest.fn(async (params) => {
    return {
      id: `cus_mock_${Date.now()}`,
      object: 'customer',
      email: params.email,
      name: params.name,
      metadata: params.metadata || {},
      created: Math.floor(Date.now() / 1000),
    };
  }),

  retrieve: jest.fn(async (id) => {
    return {
      id: id,
      object: 'customer',
      email: 'customer@test.com',
      created: Math.floor(Date.now() / 1000),
    };
  }),
};

/**
 * Mock Stripe Webhooks
 */
const mockStripeWebhooks = {
  constructEvent: jest.fn((payload, signature, secret) => {
    // Parse payload
    const event = JSON.parse(payload);

    // Validate signature (simplified for testing)
    if (!signature || signature !== 'mock_signature') {
      throw new Error('Invalid signature');
    }

    return event;
  }),
};

/**
 * Mock Stripe Client
 */
const mockStripe = {
  paymentIntents: mockStripePaymentIntents,
  charges: mockStripeCharges,
  refunds: mockStripeRefunds,
  customers: mockStripeCustomers,
  webhooks: mockStripeWebhooks,
};

/**
 * Helper to create mock webhook events
 */
function createMockWebhookEvent(type, data) {
  return {
    id: `evt_mock_${Date.now()}`,
    object: 'event',
    type: type,
    data: {
      object: data,
    },
    created: Math.floor(Date.now() / 1000),
  };
}

/**
 * Helper to simulate payment success
 */
function simulatePaymentSuccess(paymentIntentId) {
  const paymentIntent = mockPaymentIntents.get(paymentIntentId);
  if (paymentIntent) {
    paymentIntent.status = 'succeeded';
    mockPaymentIntents.set(paymentIntentId, paymentIntent);
  }
  return paymentIntent;
}

/**
 * Helper to simulate payment failure
 */
function simulatePaymentFailure(paymentIntentId, errorCode = 'card_declined') {
  const paymentIntent = mockPaymentIntents.get(paymentIntentId);
  if (paymentIntent) {
    paymentIntent.status = 'requires_payment_method';
    paymentIntent.last_payment_error = {
      code: errorCode,
      message: 'Your card was declined.',
    };
    mockPaymentIntents.set(paymentIntentId, paymentIntent);
  }
  return paymentIntent;
}

/**
 * Reset all mocks
 */
function resetMockStripe() {
  mockPaymentIntents.clear();
  mockCharges.clear();
  jest.clearAllMocks();
}

module.exports = {
  mockStripe,
  createMockWebhookEvent,
  simulatePaymentSuccess,
  simulatePaymentFailure,
  resetMockStripe,
};
