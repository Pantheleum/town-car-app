/**
 * Mock data for testing
 * Provides consistent test data across test suites
 */

// Mock Users
const mockUsers = {
  customer: {
    email: 'customer@test.com',
    password: 'Customer123!@#',
    firstName: 'John',
    lastName: 'Doe',
    phone: '+1234567890',
    role: 'customer',
  },
  staff: {
    email: 'staff@test.com',
    password: 'Staff123!@#',
    firstName: 'Jane',
    lastName: 'Smith',
    phone: '+1234567891',
    role: 'staff',
  },
  admin: {
    email: 'admin@test.com',
    password: 'Admin123!@#',
    firstName: 'Admin',
    lastName: 'User',
    phone: '+1234567892',
    role: 'admin',
  },
};

// Mock Vehicles
const mockVehicles = [
  {
    make: 'Toyota',
    model: 'Camry',
    year: 2020,
    vin: 'MOCK1234567890ABC',
    licensePlate: 'ABC123',
    color: 'Silver',
    mileage: 50000,
  },
  {
    make: 'Honda',
    model: 'Civic',
    year: 2021,
    vin: 'MOCK1234567890DEF',
    licensePlate: 'DEF456',
    color: 'Blue',
    mileage: 30000,
  },
  {
    make: 'Ford',
    model: 'F-150',
    year: 2019,
    vin: 'MOCK1234567890GHI',
    licensePlate: 'GHI789',
    color: 'Red',
    mileage: 75000,
  },
];

// Mock Services
const mockServices = [
  {
    name: 'Oil Change',
    description: 'Complete oil and filter change service',
    price: 49.99,
    duration: 30,
    category: 'maintenance',
    isActive: true,
  },
  {
    name: 'Brake Inspection',
    description: 'Comprehensive brake system inspection',
    price: 79.99,
    duration: 45,
    category: 'inspection',
    isActive: true,
  },
  {
    name: 'Tire Rotation',
    description: 'Rotate all four tires for even wear',
    price: 39.99,
    duration: 30,
    category: 'maintenance',
    isActive: true,
  },
  {
    name: 'Engine Diagnostic',
    description: 'Full engine diagnostic scan',
    price: 129.99,
    duration: 60,
    category: 'diagnostic',
    isActive: true,
  },
  {
    name: 'AC Service',
    description: 'Air conditioning system service',
    price: 89.99,
    duration: 45,
    category: 'maintenance',
    isActive: true,
  },
  {
    name: 'Transmission Service',
    description: 'Complete transmission fluid service',
    price: 159.99,
    duration: 90,
    category: 'maintenance',
    isActive: true,
  },
];

// Mock Appointments
const mockAppointments = [
  {
    status: 'pending',
    scheduledDate: new Date('2024-12-01T10:00:00Z'),
    notes: 'Regular maintenance',
  },
  {
    status: 'confirmed',
    scheduledDate: new Date('2024-12-02T14:00:00Z'),
    notes: 'Brake noise issue',
  },
  {
    status: 'in_progress',
    scheduledDate: new Date('2024-12-03T09:00:00Z'),
    notes: 'Scheduled service',
  },
  {
    status: 'completed',
    scheduledDate: new Date('2024-11-28T11:00:00Z'),
    completedDate: new Date('2024-11-28T12:00:00Z'),
    notes: 'Oil change completed',
  },
];

// Mock Payments
const mockPayments = [
  {
    amount: 49.99,
    currency: 'usd',
    status: 'pending',
    paymentMethod: 'card',
    stripePaymentIntentId: 'pi_mock_pending',
  },
  {
    amount: 79.99,
    currency: 'usd',
    status: 'succeeded',
    paymentMethod: 'card',
    stripePaymentIntentId: 'pi_mock_succeeded',
  },
  {
    amount: 39.99,
    currency: 'usd',
    status: 'failed',
    paymentMethod: 'card',
    stripePaymentIntentId: 'pi_mock_failed',
  },
];

// Mock Notifications
const mockNotifications = [
  {
    type: 'appointment_confirmed',
    title: 'Appointment Confirmed',
    message: 'Your appointment has been confirmed for Dec 1, 2024 at 10:00 AM',
    isRead: false,
  },
  {
    type: 'appointment_reminder',
    title: 'Appointment Reminder',
    message: 'Reminder: Your appointment is tomorrow at 10:00 AM',
    isRead: false,
  },
  {
    type: 'payment_success',
    title: 'Payment Successful',
    message: 'Your payment of $49.99 was successful',
    isRead: true,
  },
  {
    type: 'service_completed',
    title: 'Service Completed',
    message: 'Your vehicle service has been completed',
    isRead: false,
  },
];

// Mock Stripe Payment Intent
const mockStripePaymentIntent = {
  id: 'pi_mock_1234567890',
  object: 'payment_intent',
  amount: 4999,
  currency: 'usd',
  status: 'requires_payment_method',
  client_secret: 'pi_mock_1234567890_secret_test',
  created: Math.floor(Date.now() / 1000),
  payment_method_types: ['card'],
};

// Mock Stripe Charge
const mockStripeCharge = {
  id: 'ch_mock_1234567890',
  object: 'charge',
  amount: 4999,
  currency: 'usd',
  status: 'succeeded',
  paid: true,
  receipt_url: 'https://pay.stripe.com/receipts/mock',
};

// Mock Firebase FCM Response
const mockFirebaseFCMResponse = {
  messageId: 'mock_fcm_message_id_1234567890',
  success: true,
};

// Mock Twilio SMS Response
const mockTwilioSMSResponse = {
  sid: 'mock_sms_sid_1234567890',
  status: 'sent',
  to: '+1234567890',
  from: '+1987654321',
  body: 'Test SMS message',
};

// Mock SendGrid Email Response
const mockSendGridEmailResponse = {
  statusCode: 202,
  headers: {
    'x-message-id': 'mock_email_id_1234567890',
  },
};

// Mock JWT Token
const mockJWTToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiIxIiwiZW1haWwiOiJ0ZXN0QGV4YW1wbGUuY29tIiwicm9sZSI6ImN1c3RvbWVyIiwiaWF0IjoxNjE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c';

// Invalid/Malformed Data for Testing
const invalidData = {
  email: {
    missing: '',
    invalid: 'not-an-email',
    tooLong: 'a'.repeat(256) + '@test.com',
  },
  password: {
    missing: '',
    tooShort: '123',
    noUppercase: 'test123!@#',
    noLowercase: 'TEST123!@#',
    noNumber: 'TestTest!@#',
    noSpecial: 'Test123456',
  },
  phone: {
    missing: '',
    invalid: '123',
    wrongFormat: '1234567890',
  },
  vin: {
    missing: '',
    tooShort: '12345',
    tooLong: '123456789012345678',
  },
  year: {
    tooOld: 1899,
    tooNew: new Date().getFullYear() + 2,
    notNumber: 'abc',
  },
  price: {
    negative: -10.00,
    zero: 0,
    tooHigh: 999999.99,
    notNumber: 'abc',
  },
  date: {
    past: new Date('2020-01-01'),
    invalid: 'not-a-date',
    tooFarFuture: new Date('2050-01-01'),
  },
};

// API Response Templates
const apiResponses = {
  success: {
    status: 'success',
    message: 'Operation successful',
  },
  error: {
    status: 'error',
    message: 'Operation failed',
  },
  validationError: {
    status: 'error',
    message: 'Validation failed',
    errors: [],
  },
  unauthorized: {
    status: 'error',
    message: 'Unauthorized access',
  },
  forbidden: {
    status: 'error',
    message: 'Forbidden',
  },
  notFound: {
    status: 'error',
    message: 'Resource not found',
  },
};

// Pagination Data
const paginationDefaults = {
  page: 1,
  limit: 10,
  sort: 'createdAt',
  order: 'desc',
};

module.exports = {
  mockUsers,
  mockVehicles,
  mockServices,
  mockAppointments,
  mockPayments,
  mockNotifications,
  mockStripePaymentIntent,
  mockStripeCharge,
  mockFirebaseFCMResponse,
  mockTwilioSMSResponse,
  mockSendGridEmailResponse,
  mockJWTToken,
  invalidData,
  apiResponses,
  paginationDefaults,
};
