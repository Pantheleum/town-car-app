const request = require('supertest');
const { prisma, generateTestToken } = require('./testSetup');

/**
 * Make authenticated request
 * @param {Object} app - Express app
 * @param {string} method - HTTP method
 * @param {string} url - Request URL
 * @param {Object} token - JWT token or user object
 * @returns {Object} Supertest request
 */
function makeAuthenticatedRequest(app, method, url, token) {
  const tokenString = typeof token === 'string' ? token : generateTestToken(token);

  return request(app)
    [method.toLowerCase()](url)
    .set('Authorization', `Bearer ${tokenString}`);
}

/**
 * Create test vehicle
 * @param {string} userId - User ID
 * @param {Object} vehicleData - Vehicle data
 * @returns {Promise<Object>} Created vehicle
 */
async function createTestVehicle(userId, vehicleData = {}) {
  const defaultVehicle = {
    make: 'Honda',
    model: 'Civic',
    year: 2021,
    vin: `VIN${Date.now()}`,
    licensePlate: `LP${Date.now().toString().slice(-6)}`,
    color: 'Blue',
    mileage: 30000,
  };

  return await prisma.vehicle.create({
    data: {
      userId,
      ...defaultVehicle,
      ...vehicleData,
    },
  });
}

/**
 * Create test service
 * @param {Object} serviceData - Service data
 * @returns {Promise<Object>} Created service
 */
async function createTestService(serviceData = {}) {
  const defaultService = {
    name: `Test Service ${Date.now()}`,
    description: 'Test service description',
    price: 99.99,
    duration: 60,
    category: 'maintenance',
  };

  return await prisma.service.create({
    data: {
      ...defaultService,
      ...serviceData,
    },
  });
}

/**
 * Create test appointment
 * @param {Object} appointmentData - Appointment data
 * @returns {Promise<Object>} Created appointment
 */
async function createTestAppointment(appointmentData = {}) {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(10, 0, 0, 0);

  const defaultAppointment = {
    status: 'pending',
    scheduledDate: tomorrow,
    notes: 'Test appointment',
  };

  return await prisma.appointment.create({
    data: {
      ...defaultAppointment,
      ...appointmentData,
    },
  });
}

/**
 * Create test payment
 * @param {Object} paymentData - Payment data
 * @returns {Promise<Object>} Created payment
 */
async function createTestPayment(paymentData = {}) {
  const defaultPayment = {
    amount: 100.00,
    currency: 'usd',
    status: 'pending',
    paymentMethod: 'card',
    stripePaymentIntentId: `pi_test_${Date.now()}`,
  };

  return await prisma.payment.create({
    data: {
      ...defaultPayment,
      ...paymentData,
    },
  });
}

/**
 * Create test notification
 * @param {Object} notificationData - Notification data
 * @returns {Promise<Object>} Created notification
 */
async function createTestNotification(notificationData = {}) {
  const defaultNotification = {
    type: 'general',
    title: 'Test Notification',
    message: 'Test notification message',
    isRead: false,
  };

  return await prisma.notification.create({
    data: {
      ...defaultNotification,
      ...notificationData,
    },
  });
}

/**
 * Generate random email
 * @returns {string} Random email
 */
function generateRandomEmail() {
  return `test${Date.now()}${Math.random().toString(36).substring(7)}@example.com`;
}

/**
 * Generate random phone
 * @returns {string} Random phone number
 */
function generateRandomPhone() {
  return `+1${Math.floor(Math.random() * 9000000000 + 1000000000)}`;
}

/**
 * Generate random VIN
 * @returns {string} Random VIN
 */
function generateRandomVIN() {
  const chars = 'ABCDEFGHJKLMNPRSTUVWXYZ0123456789';
  let vin = '';
  for (let i = 0; i < 17; i++) {
    vin += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return vin;
}

/**
 * Generate random license plate
 * @returns {string} Random license plate
 */
function generateRandomLicensePlate() {
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const numbers = '0123456789';
  return (
    letters.charAt(Math.floor(Math.random() * letters.length)) +
    letters.charAt(Math.floor(Math.random() * letters.length)) +
    letters.charAt(Math.floor(Math.random() * letters.length)) +
    numbers.charAt(Math.floor(Math.random() * numbers.length)) +
    numbers.charAt(Math.floor(Math.random() * numbers.length)) +
    numbers.charAt(Math.floor(Math.random() * numbers.length))
  );
}

/**
 * Create date in future
 * @param {number} days - Days in future
 * @param {number} hours - Hour of day
 * @returns {Date} Future date
 */
function createFutureDate(days = 1, hours = 10) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hours, 0, 0, 0);
  return date;
}

/**
 * Create date in past
 * @param {number} days - Days in past
 * @param {number} hours - Hour of day
 * @returns {Date} Past date
 */
function createPastDate(days = 1, hours = 10) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(hours, 0, 0, 0);
  return date;
}

/**
 * Assert response structure
 * @param {Object} response - API response
 * @param {number} expectedStatus - Expected status code
 * @param {Array} expectedFields - Expected fields in response
 */
function assertResponseStructure(response, expectedStatus, expectedFields = []) {
  expect(response.status).toBe(expectedStatus);

  if (expectedFields.length > 0) {
    expectedFields.forEach(field => {
      expect(response.body).toHaveProperty(field);
    });
  }
}

/**
 * Assert validation error
 * @param {Object} response - API response
 * @param {string} field - Field with error
 */
function assertValidationError(response, field = null) {
  expect(response.status).toBe(400);
  expect(response.body).toHaveProperty('error');

  if (field) {
    expect(response.body.error.toLowerCase()).toContain(field.toLowerCase());
  }
}

/**
 * Assert authentication error
 * @param {Object} response - API response
 */
function assertAuthError(response) {
  expect([401, 403]).toContain(response.status);
  expect(response.body).toHaveProperty('error');
}

/**
 * Assert not found error
 * @param {Object} response - API response
 */
function assertNotFoundError(response) {
  expect(response.status).toBe(404);
  expect(response.body).toHaveProperty('error');
}

/**
 * Wait for async operation
 * @param {number} ms - Milliseconds to wait
 */
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Mock console methods
 * Useful for suppressing console output in tests
 */
function mockConsole() {
  global.console = {
    ...console,
    log: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
    info: jest.fn(),
  };
}

/**
 * Restore console methods
 */
function restoreConsole() {
  jest.restoreAllMocks();
}

/**
 * Create test context
 * Sets up common test data
 */
async function createTestContext() {
  const { createTestUser } = require('./testSetup');

  const customer = await createTestUser({
    email: generateRandomEmail(),
    role: 'customer',
  });

  const staff = await createTestUser({
    email: generateRandomEmail(),
    role: 'staff',
  });

  const admin = await createTestUser({
    email: generateRandomEmail(),
    role: 'admin',
  });

  const vehicle = await createTestVehicle(customer.id);
  const service = await createTestService();

  return {
    users: { customer, staff, admin },
    vehicle,
    service,
    tokens: {
      customer: generateTestToken({ userId: customer.id, role: 'customer' }),
      staff: generateTestToken({ userId: staff.id, role: 'staff' }),
      admin: generateTestToken({ userId: admin.id, role: 'admin' }),
    },
  };
}

module.exports = {
  makeAuthenticatedRequest,
  createTestVehicle,
  createTestService,
  createTestAppointment,
  createTestPayment,
  createTestNotification,
  generateRandomEmail,
  generateRandomPhone,
  generateRandomVIN,
  generateRandomLicensePlate,
  createFutureDate,
  createPastDate,
  assertResponseStructure,
  assertValidationError,
  assertAuthError,
  assertNotFoundError,
  sleep,
  mockConsole,
  restoreConsole,
  createTestContext,
};
