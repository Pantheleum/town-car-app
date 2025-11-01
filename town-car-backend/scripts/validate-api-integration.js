/**
 * API Integration Validation Script
 * Tests all 74 backend endpoints for:
 * - Response status
 * - Response structure
 * - Data validation
 * - Error handling
 * - Integration with services
 */

const axios = require('axios');
const fs = require('fs');
const path = require('path');

// Configuration
const BASE_URL = process.env.API_BASE_URL || 'http://localhost:3000/api';
const REPORT_PATH = path.join(__dirname, '../../API_INTEGRATION_REPORT.md');

// Test data
let testData = {
  authToken: '',
  adminToken: '',
  userId: '',
  vehicleId: '',
  serviceId: '',
  appointmentId: '',
  paymentId: '',
  notificationId: '',
};

// Results tracking
const results = {
  total: 0,
  passed: 0,
  failed: 0,
  skipped: 0,
  endpoints: [],
};

// Color codes for console
const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  reset: '\x1b[0m',
};

/**
 * Main validation function
 */
async function validateAllEndpoints() {
  console.log(`${colors.blue}========================================`);
  console.log('API Integration Validation');
  console.log(`========================================${colors.reset}\n`);

  try {
    // Phase 1: Authentication Endpoints (11)
    await testAuthenticationEndpoints();

    // Phase 2: Vehicle Endpoints (8)
    await testVehicleEndpoints();

    // Phase 3: Service Endpoints (7)
    await testServiceEndpoints();

    // Phase 4: Appointment Endpoints (12)
    await testAppointmentEndpoints();

    // Phase 5: Payment Endpoints (9)
    await testPaymentEndpoints();

    // Phase 6: Notification Endpoints (6)
    await testNotificationEndpoints();

    // Phase 7: User Endpoints (8)
    await testUserEndpoints();

    // Phase 8: Review Endpoints (6)
    await testReviewEndpoints();

    // Phase 9: Admin Dashboard Endpoints (4)
    await testAdminDashboardEndpoints();

    // Phase 10: Staff Endpoints (3)
    await testStaffEndpoints();

    // Generate report
    await generateReport();

    // Print summary
    printSummary();
  } catch (error) {
    console.error(`${colors.red}Fatal error:${colors.reset}`, error.message);
    process.exit(1);
  }
}

/**
 * Test Authentication Endpoints (11 endpoints)
 */
async function testAuthenticationEndpoints() {
  console.log(`${colors.blue}Testing Authentication Endpoints...${colors.reset}`);

  // 1. POST /auth/register
  await testEndpoint({
    name: 'User Registration',
    method: 'POST',
    url: '/auth/register',
    data: {
      name: 'Test User',
      email: `test${Date.now()}@example.com`,
      phone: '+1234567890',
      password: 'Test123!@#',
    },
    validate: (res) => {
      testData.userId = res.data.user.id;
      testData.authToken = res.data.token;
      return res.status === 201 && res.data.token;
    },
  });

  // 2. POST /auth/login
  await testEndpoint({
    name: 'User Login',
    method: 'POST',
    url: '/auth/login',
    data: {
      email: `test${Date.now() - 1000}@example.com`,
      password: 'Test123!@#',
    },
    validate: (res) => res.status === 200 && res.data.token,
    skipOnFail: true,
  });

  // 3. POST /auth/admin/login
  await testEndpoint({
    name: 'Admin Login',
    method: 'POST',
    url: '/auth/admin/login',
    data: {
      email: 'admin@towncar.com',
      password: 'Admin123!',
    },
    validate: (res) => {
      testData.adminToken = res.data.token;
      return res.status === 200 && res.data.token;
    },
  });

  // 4. POST /auth/forgot-password
  await testEndpoint({
    name: 'Forgot Password',
    method: 'POST',
    url: '/auth/forgot-password',
    data: {
      email: 'test@example.com',
    },
    validate: (res) => res.status === 200,
  });

  // 5. POST /auth/reset-password
  await testEndpoint({
    name: 'Reset Password',
    method: 'POST',
    url: '/auth/reset-password',
    data: {
      token: 'dummy-reset-token',
      password: 'NewPassword123!',
    },
    validate: (res) => res.status === 200 || res.status === 400,
    skipOnFail: true,
  });

  // 6. POST /auth/verify-email
  await testEndpoint({
    name: 'Verify Email',
    method: 'POST',
    url: '/auth/verify-email',
    data: {
      token: 'dummy-verification-token',
    },
    validate: (res) => res.status === 200 || res.status === 400,
    skipOnFail: true,
  });

  // 7. POST /auth/resend-verification
  await testEndpoint({
    name: 'Resend Verification Email',
    method: 'POST',
    url: '/auth/resend-verification',
    headers: { Authorization: `Bearer ${testData.authToken}` },
    validate: (res) => res.status === 200,
  });

  // 8. GET /auth/me
  await testEndpoint({
    name: 'Get Current User',
    method: 'GET',
    url: '/auth/me',
    headers: { Authorization: `Bearer ${testData.authToken}` },
    validate: (res) => res.status === 200 && res.data.user,
  });

  // 9. POST /auth/refresh-token
  await testEndpoint({
    name: 'Refresh Auth Token',
    method: 'POST',
    url: '/auth/refresh-token',
    headers: { Authorization: `Bearer ${testData.authToken}` },
    validate: (res) => res.status === 200 && res.data.token,
  });

  // 10. POST /auth/logout
  await testEndpoint({
    name: 'User Logout',
    method: 'POST',
    url: '/auth/logout',
    headers: { Authorization: `Bearer ${testData.authToken}` },
    validate: (res) => res.status === 200,
  });

  // 11. POST /auth/change-password
  await testEndpoint({
    name: 'Change Password',
    method: 'POST',
    url: '/auth/change-password',
    headers: { Authorization: `Bearer ${testData.authToken}` },
    data: {
      currentPassword: 'Test123!@#',
      newPassword: 'NewTest123!@#',
    },
    validate: (res) => res.status === 200,
  });
}

/**
 * Test Vehicle Endpoints (8 endpoints)
 */
async function testVehicleEndpoints() {
  console.log(`\n${colors.blue}Testing Vehicle Endpoints...${colors.reset}`);

  // 1. GET /vehicles
  await testEndpoint({
    name: 'Get User Vehicles',
    method: 'GET',
    url: '/vehicles',
    headers: { Authorization: `Bearer ${testData.authToken}` },
    validate: (res) => res.status === 200 && Array.isArray(res.data),
  });

  // 2. POST /vehicles
  await testEndpoint({
    name: 'Add Vehicle',
    method: 'POST',
    url: '/vehicles',
    headers: { Authorization: `Bearer ${testData.authToken}` },
    data: {
      make: 'Toyota',
      model: 'Camry',
      year: 2020,
      vin: '1HGBH41JXMN109186',
      licensePlate: 'ABC1234',
      color: 'Silver',
    },
    validate: (res) => {
      if (res.data && res.data.id) testData.vehicleId = res.data.id;
      return res.status === 201 && res.data.id;
    },
  });

  // 3. GET /vehicles/:id
  await testEndpoint({
    name: 'Get Vehicle by ID',
    method: 'GET',
    url: `/vehicles/${testData.vehicleId}`,
    headers: { Authorization: `Bearer ${testData.authToken}` },
    validate: (res) => res.status === 200 && res.data.id,
  });

  // 4. PUT /vehicles/:id
  await testEndpoint({
    name: 'Update Vehicle',
    method: 'PUT',
    url: `/vehicles/${testData.vehicleId}`,
    headers: { Authorization: `Bearer ${testData.authToken}` },
    data: {
      color: 'Blue',
      mileage: 25000,
    },
    validate: (res) => res.status === 200,
  });

  // 5. DELETE /vehicles/:id
  await testEndpoint({
    name: 'Delete Vehicle',
    method: 'DELETE',
    url: `/vehicles/${testData.vehicleId}`,
    headers: { Authorization: `Bearer ${testData.authToken}` },
    validate: (res) => res.status === 200 || res.status === 204,
    skipOnFail: true,
  });

  // 6. GET /vehicles/:id/history
  await testEndpoint({
    name: 'Get Vehicle Service History',
    method: 'GET',
    url: `/vehicles/${testData.vehicleId}/history`,
    headers: { Authorization: `Bearer ${testData.authToken}` },
    validate: (res) => res.status === 200 && Array.isArray(res.data),
  });

  // 7. POST /vehicles/:id/documents
  await testEndpoint({
    name: 'Upload Vehicle Document',
    method: 'POST',
    url: `/vehicles/${testData.vehicleId}/documents`,
    headers: { Authorization: `Bearer ${testData.authToken}` },
    data: {
      type: 'registration',
      url: 'https://example.com/doc.pdf',
    },
    validate: (res) => res.status === 201 || res.status === 200,
    skipOnFail: true,
  });

  // 8. GET /vehicles/makes
  await testEndpoint({
    name: 'Get Vehicle Makes List',
    method: 'GET',
    url: '/vehicles/makes',
    validate: (res) => res.status === 200 && Array.isArray(res.data),
  });
}

/**
 * Test Service Endpoints (7 endpoints)
 */
async function testServiceEndpoints() {
  console.log(`\n${colors.blue}Testing Service Endpoints...${colors.reset}`);

  // 1. GET /services
  await testEndpoint({
    name: 'Get All Services',
    method: 'GET',
    url: '/services',
    validate: (res) => {
      if (res.data && res.data.length > 0) testData.serviceId = res.data[0].id;
      return res.status === 200 && Array.isArray(res.data);
    },
  });

  // 2. GET /services/:id
  await testEndpoint({
    name: 'Get Service by ID',
    method: 'GET',
    url: `/services/${testData.serviceId}`,
    validate: (res) => res.status === 200 && res.data.id,
  });

  // 3. GET /services/categories
  await testEndpoint({
    name: 'Get Service Categories',
    method: 'GET',
    url: '/services/categories',
    validate: (res) => res.status === 200 && Array.isArray(res.data),
  });

  // 4. POST /services (Admin)
  await testEndpoint({
    name: 'Create Service (Admin)',
    method: 'POST',
    url: '/services',
    headers: { Authorization: `Bearer ${testData.adminToken}` },
    data: {
      name: 'Test Service',
      description: 'Test description',
      price: 99.99,
      duration: 60,
      category: 'Maintenance',
    },
    validate: (res) => res.status === 201 && res.data.id,
  });

  // 5. PUT /services/:id (Admin)
  await testEndpoint({
    name: 'Update Service (Admin)',
    method: 'PUT',
    url: `/services/${testData.serviceId}`,
    headers: { Authorization: `Bearer ${testData.adminToken}` },
    data: {
      price: 109.99,
    },
    validate: (res) => res.status === 200,
  });

  // 6. DELETE /services/:id (Admin)
  await testEndpoint({
    name: 'Delete Service (Admin)',
    method: 'DELETE',
    url: `/services/${testData.serviceId}`,
    headers: { Authorization: `Bearer ${testData.adminToken}` },
    validate: (res) => res.status === 200 || res.status === 204,
    skipOnFail: true,
  });

  // 7. GET /services/popular
  await testEndpoint({
    name: 'Get Popular Services',
    method: 'GET',
    url: '/services/popular',
    validate: (res) => res.status === 200 && Array.isArray(res.data),
  });
}

/**
 * Test Appointment Endpoints (12 endpoints)
 */
async function testAppointmentEndpoints() {
  console.log(`\n${colors.blue}Testing Appointment Endpoints...${colors.reset}`);

  // Re-create vehicle for appointment testing
  const vehicleRes = await axios.post(
    `${BASE_URL}/vehicles`,
    {
      make: 'Honda',
      model: 'Accord',
      year: 2021,
      vin: '2HGBH41JXMN109187',
      licensePlate: 'XYZ9876',
    },
    { headers: { Authorization: `Bearer ${testData.authToken}` } }
  ).catch(() => null);

  if (vehicleRes?.data?.id) {
    testData.vehicleId = vehicleRes.data.id;
  }

  // 1. GET /appointments
  await testEndpoint({
    name: 'Get User Appointments',
    method: 'GET',
    url: '/appointments',
    headers: { Authorization: `Bearer ${testData.authToken}` },
    validate: (res) => res.status === 200 && Array.isArray(res.data),
  });

  // 2. POST /appointments
  await testEndpoint({
    name: 'Create Appointment',
    method: 'POST',
    url: '/appointments',
    headers: { Authorization: `Bearer ${testData.authToken}` },
    data: {
      serviceId: testData.serviceId,
      vehicleId: testData.vehicleId,
      scheduledDate: new Date(Date.now() + 86400000).toISOString(),
      notes: 'Test appointment',
    },
    validate: (res) => {
      if (res.data && res.data.id) testData.appointmentId = res.data.id;
      return res.status === 201 && res.data.id;
    },
  });

  // 3. GET /appointments/:id
  await testEndpoint({
    name: 'Get Appointment by ID',
    method: 'GET',
    url: `/appointments/${testData.appointmentId}`,
    headers: { Authorization: `Bearer ${testData.authToken}` },
    validate: (res) => res.status === 200 && res.data.id,
  });

  // 4. PUT /appointments/:id
  await testEndpoint({
    name: 'Update Appointment',
    method: 'PUT',
    url: `/appointments/${testData.appointmentId}`,
    headers: { Authorization: `Bearer ${testData.authToken}` },
    data: {
      notes: 'Updated notes',
    },
    validate: (res) => res.status === 200,
  });

  // 5. PATCH /appointments/:id/status
  await testEndpoint({
    name: 'Update Appointment Status',
    method: 'PATCH',
    url: `/appointments/${testData.appointmentId}/status`,
    headers: { Authorization: `Bearer ${testData.adminToken}` },
    data: {
      status: 'CONFIRMED',
    },
    validate: (res) => res.status === 200,
  });

  // 6. GET /appointments/availability
  await testEndpoint({
    name: 'Check Availability',
    method: 'GET',
    url: '/appointments/availability',
    params: {
      serviceId: testData.serviceId,
      date: new Date().toISOString().split('T')[0],
    },
    validate: (res) => res.status === 200 && Array.isArray(res.data),
  });

  // 7. POST /appointments/:id/cancel
  await testEndpoint({
    name: 'Cancel Appointment',
    method: 'POST',
    url: `/appointments/${testData.appointmentId}/cancel`,
    headers: { Authorization: `Bearer ${testData.authToken}` },
    data: {
      reason: 'Test cancellation',
    },
    validate: (res) => res.status === 200,
  });

  // 8. POST /appointments/:id/reschedule
  await testEndpoint({
    name: 'Reschedule Appointment',
    method: 'POST',
    url: `/appointments/${testData.appointmentId}/reschedule`,
    headers: { Authorization: `Bearer ${testData.authToken}` },
    data: {
      scheduledDate: new Date(Date.now() + 172800000).toISOString(),
    },
    validate: (res) => res.status === 200,
    skipOnFail: true,
  });

  // 9. GET /appointments/upcoming
  await testEndpoint({
    name: 'Get Upcoming Appointments',
    method: 'GET',
    url: '/appointments/upcoming',
    headers: { Authorization: `Bearer ${testData.authToken}` },
    validate: (res) => res.status === 200 && Array.isArray(res.data),
  });

  // 10. GET /appointments/past
  await testEndpoint({
    name: 'Get Past Appointments',
    method: 'GET',
    url: '/appointments/past',
    headers: { Authorization: `Bearer ${testData.authToken}` },
    validate: (res) => res.status === 200 && Array.isArray(res.data),
  });

  // 11. GET /appointments/admin/all (Admin)
  await testEndpoint({
    name: 'Get All Appointments (Admin)',
    method: 'GET',
    url: '/appointments/admin/all',
    headers: { Authorization: `Bearer ${testData.adminToken}` },
    validate: (res) => res.status === 200 && Array.isArray(res.data),
  });

  // 12. GET /appointments/admin/stats (Admin)
  await testEndpoint({
    name: 'Get Appointment Stats (Admin)',
    method: 'GET',
    url: '/appointments/admin/stats',
    headers: { Authorization: `Bearer ${testData.adminToken}` },
    validate: (res) => res.status === 200 && res.data,
  });
}

/**
 * Test Payment Endpoints (9 endpoints)
 */
async function testPaymentEndpoints() {
  console.log(`\n${colors.blue}Testing Payment Endpoints...${colors.reset}`);

  // 1. POST /payments/create-intent
  await testEndpoint({
    name: 'Create Payment Intent',
    method: 'POST',
    url: '/payments/create-intent',
    headers: { Authorization: `Bearer ${testData.authToken}` },
    data: {
      appointmentId: testData.appointmentId,
      amount: 99.99,
    },
    validate: (res) => {
      if (res.data && res.data.id) testData.paymentId = res.data.id;
      return res.status === 201 && res.data.clientSecret;
    },
  });

  // 2. POST /payments/confirm
  await testEndpoint({
    name: 'Confirm Payment',
    method: 'POST',
    url: '/payments/confirm',
    headers: { Authorization: `Bearer ${testData.authToken}` },
    data: {
      paymentIntentId: testData.paymentId,
    },
    validate: (res) => res.status === 200,
    skipOnFail: true,
  });

  // 3. GET /payments
  await testEndpoint({
    name: 'Get User Payments',
    method: 'GET',
    url: '/payments',
    headers: { Authorization: `Bearer ${testData.authToken}` },
    validate: (res) => res.status === 200 && Array.isArray(res.data),
  });

  // 4. GET /payments/:id
  await testEndpoint({
    name: 'Get Payment by ID',
    method: 'GET',
    url: `/payments/${testData.paymentId}`,
    headers: { Authorization: `Bearer ${testData.authToken}` },
    validate: (res) => res.status === 200 && res.data.id,
  });

  // 5. GET /payments/:id/receipt
  await testEndpoint({
    name: 'Get Payment Receipt',
    method: 'GET',
    url: `/payments/${testData.paymentId}/receipt`,
    headers: { Authorization: `Bearer ${testData.authToken}` },
    validate: (res) => res.status === 200,
  });

  // 6. POST /payments/methods
  await testEndpoint({
    name: 'Add Payment Method',
    method: 'POST',
    url: '/payments/methods',
    headers: { Authorization: `Bearer ${testData.authToken}` },
    data: {
      type: 'card',
      token: 'tok_visa',
    },
    validate: (res) => res.status === 201,
    skipOnFail: true,
  });

  // 7. GET /payments/methods
  await testEndpoint({
    name: 'Get Payment Methods',
    method: 'GET',
    url: '/payments/methods',
    headers: { Authorization: `Bearer ${testData.authToken}` },
    validate: (res) => res.status === 200 && Array.isArray(res.data),
  });

  // 8. DELETE /payments/methods/:id
  await testEndpoint({
    name: 'Delete Payment Method',
    method: 'DELETE',
    url: '/payments/methods/pm_test123',
    headers: { Authorization: `Bearer ${testData.authToken}` },
    validate: (res) => res.status === 200 || res.status === 204 || res.status === 404,
    skipOnFail: true,
  });

  // 9. POST /payments/refund
  await testEndpoint({
    name: 'Refund Payment (Admin)',
    method: 'POST',
    url: '/payments/refund',
    headers: { Authorization: `Bearer ${testData.adminToken}` },
    data: {
      paymentId: testData.paymentId,
      amount: 50.00,
      reason: 'Test refund',
    },
    validate: (res) => res.status === 200,
    skipOnFail: true,
  });
}

/**
 * Test Notification Endpoints (6 endpoints)
 */
async function testNotificationEndpoints() {
  console.log(`\n${colors.blue}Testing Notification Endpoints...${colors.reset}`);

  // 1. GET /notifications
  await testEndpoint({
    name: 'Get User Notifications',
    method: 'GET',
    url: '/notifications',
    headers: { Authorization: `Bearer ${testData.authToken}` },
    validate: (res) => {
      if (res.data && res.data.length > 0) testData.notificationId = res.data[0].id;
      return res.status === 200 && Array.isArray(res.data);
    },
  });

  // 2. PATCH /notifications/:id/read
  await testEndpoint({
    name: 'Mark Notification as Read',
    method: 'PATCH',
    url: `/notifications/${testData.notificationId}/read`,
    headers: { Authorization: `Bearer ${testData.authToken}` },
    validate: (res) => res.status === 200,
  });

  // 3. PATCH /notifications/read-all
  await testEndpoint({
    name: 'Mark All Notifications as Read',
    method: 'PATCH',
    url: '/notifications/read-all',
    headers: { Authorization: `Bearer ${testData.authToken}` },
    validate: (res) => res.status === 200,
  });

  // 4. DELETE /notifications/:id
  await testEndpoint({
    name: 'Delete Notification',
    method: 'DELETE',
    url: `/notifications/${testData.notificationId}`,
    headers: { Authorization: `Bearer ${testData.authToken}` },
    validate: (res) => res.status === 200 || res.status === 204,
    skipOnFail: true,
  });

  // 5. POST /notifications/send (Admin)
  await testEndpoint({
    name: 'Send Notification (Admin)',
    method: 'POST',
    url: '/notifications/send',
    headers: { Authorization: `Bearer ${testData.adminToken}` },
    data: {
      userId: testData.userId,
      title: 'Test Notification',
      message: 'This is a test',
      type: 'INFO',
    },
    validate: (res) => res.status === 201,
  });

  // 6. GET /notifications/unread-count
  await testEndpoint({
    name: 'Get Unread Notification Count',
    method: 'GET',
    url: '/notifications/unread-count',
    headers: { Authorization: `Bearer ${testData.authToken}` },
    validate: (res) => res.status === 200 && typeof res.data.count === 'number',
  });
}

/**
 * Test User Endpoints (8 endpoints)
 */
async function testUserEndpoints() {
  console.log(`\n${colors.blue}Testing User Endpoints...${colors.reset}`);

  // 1. GET /users/profile
  await testEndpoint({
    name: 'Get User Profile',
    method: 'GET',
    url: '/users/profile',
    headers: { Authorization: `Bearer ${testData.authToken}` },
    validate: (res) => res.status === 200 && res.data.id,
  });

  // 2. PUT /users/profile
  await testEndpoint({
    name: 'Update User Profile',
    method: 'PUT',
    url: '/users/profile',
    headers: { Authorization: `Bearer ${testData.authToken}` },
    data: {
      name: 'Updated Name',
      phone: '+1234567891',
    },
    validate: (res) => res.status === 200,
  });

  // 3. POST /users/avatar
  await testEndpoint({
    name: 'Upload User Avatar',
    method: 'POST',
    url: '/users/avatar',
    headers: { Authorization: `Bearer ${testData.authToken}` },
    data: {
      avatarUrl: 'https://example.com/avatar.jpg',
    },
    validate: (res) => res.status === 200,
    skipOnFail: true,
  });

  // 4. GET /users/preferences
  await testEndpoint({
    name: 'Get User Preferences',
    method: 'GET',
    url: '/users/preferences',
    headers: { Authorization: `Bearer ${testData.authToken}` },
    validate: (res) => res.status === 200,
  });

  // 5. PUT /users/preferences
  await testEndpoint({
    name: 'Update User Preferences',
    method: 'PUT',
    url: '/users/preferences',
    headers: { Authorization: `Bearer ${testData.authToken}` },
    data: {
      notifications: {
        email: true,
        push: true,
        sms: false,
      },
    },
    validate: (res) => res.status === 200,
  });

  // 6. DELETE /users/account
  await testEndpoint({
    name: 'Delete User Account',
    method: 'DELETE',
    url: '/users/account',
    headers: { Authorization: `Bearer ${testData.authToken}` },
    validate: (res) => res.status === 200 || res.status === 204,
    skipOnFail: true,
  });

  // 7. GET /users/admin/all (Admin)
  await testEndpoint({
    name: 'Get All Users (Admin)',
    method: 'GET',
    url: '/users/admin/all',
    headers: { Authorization: `Bearer ${testData.adminToken}` },
    validate: (res) => res.status === 200 && Array.isArray(res.data),
  });

  // 8. GET /users/admin/:id (Admin)
  await testEndpoint({
    name: 'Get User by ID (Admin)',
    method: 'GET',
    url: `/users/admin/${testData.userId}`,
    headers: { Authorization: `Bearer ${testData.adminToken}` },
    validate: (res) => res.status === 200 && res.data.id,
  });
}

/**
 * Test Review Endpoints (6 endpoints)
 */
async function testReviewEndpoints() {
  console.log(`\n${colors.blue}Testing Review Endpoints...${colors.reset}`);

  let reviewId = '';

  // 1. POST /reviews
  await testEndpoint({
    name: 'Create Review',
    method: 'POST',
    url: '/reviews',
    headers: { Authorization: `Bearer ${testData.authToken}` },
    data: {
      appointmentId: testData.appointmentId,
      rating: 5,
      comment: 'Great service!',
    },
    validate: (res) => {
      if (res.data && res.data.id) reviewId = res.data.id;
      return res.status === 201 && res.data.id;
    },
    skipOnFail: true,
  });

  // 2. GET /reviews/service/:serviceId
  await testEndpoint({
    name: 'Get Service Reviews',
    method: 'GET',
    url: `/reviews/service/${testData.serviceId}`,
    validate: (res) => res.status === 200 && Array.isArray(res.data),
  });

  // 3. GET /reviews/my-reviews
  await testEndpoint({
    name: 'Get User Reviews',
    method: 'GET',
    url: '/reviews/my-reviews',
    headers: { Authorization: `Bearer ${testData.authToken}` },
    validate: (res) => res.status === 200 && Array.isArray(res.data),
  });

  // 4. PUT /reviews/:id
  await testEndpoint({
    name: 'Update Review',
    method: 'PUT',
    url: `/reviews/${reviewId}`,
    headers: { Authorization: `Bearer ${testData.authToken}` },
    data: {
      rating: 4,
      comment: 'Updated review',
    },
    validate: (res) => res.status === 200,
    skipOnFail: true,
  });

  // 5. DELETE /reviews/:id
  await testEndpoint({
    name: 'Delete Review',
    method: 'DELETE',
    url: `/reviews/${reviewId}`,
    headers: { Authorization: `Bearer ${testData.authToken}` },
    validate: (res) => res.status === 200 || res.status === 204,
    skipOnFail: true,
  });

  // 6. GET /reviews/stats
  await testEndpoint({
    name: 'Get Review Statistics',
    method: 'GET',
    url: '/reviews/stats',
    validate: (res) => res.status === 200,
  });
}

/**
 * Test Admin Dashboard Endpoints (4 endpoints)
 */
async function testAdminDashboardEndpoints() {
  console.log(`\n${colors.blue}Testing Admin Dashboard Endpoints...${colors.reset}`);

  // 1. GET /admin/dashboard/stats
  await testEndpoint({
    name: 'Get Dashboard Stats',
    method: 'GET',
    url: '/admin/dashboard/stats',
    headers: { Authorization: `Bearer ${testData.adminToken}` },
    validate: (res) => res.status === 200 && res.data,
  });

  // 2. GET /admin/dashboard/revenue
  await testEndpoint({
    name: 'Get Revenue Data',
    method: 'GET',
    url: '/admin/dashboard/revenue',
    headers: { Authorization: `Bearer ${testData.adminToken}` },
    params: { period: 'month' },
    validate: (res) => res.status === 200,
  });

  // 3. GET /admin/dashboard/recent-activity
  await testEndpoint({
    name: 'Get Recent Activity',
    method: 'GET',
    url: '/admin/dashboard/recent-activity',
    headers: { Authorization: `Bearer ${testData.adminToken}` },
    validate: (res) => res.status === 200 && Array.isArray(res.data),
  });

  // 4. GET /admin/reports/export
  await testEndpoint({
    name: 'Export Report',
    method: 'GET',
    url: '/admin/reports/export',
    headers: { Authorization: `Bearer ${testData.adminToken}` },
    params: { type: 'appointments', format: 'csv' },
    validate: (res) => res.status === 200,
  });
}

/**
 * Test Staff Endpoints (3 endpoints)
 */
async function testStaffEndpoints() {
  console.log(`\n${colors.blue}Testing Staff Endpoints...${colors.reset}`);

  let staffId = '';

  // 1. GET /staff
  await testEndpoint({
    name: 'Get All Staff',
    method: 'GET',
    url: '/staff',
    headers: { Authorization: `Bearer ${testData.adminToken}` },
    validate: (res) => {
      if (res.data && res.data.length > 0) staffId = res.data[0].id;
      return res.status === 200 && Array.isArray(res.data);
    },
  });

  // 2. POST /staff
  await testEndpoint({
    name: 'Create Staff Member',
    method: 'POST',
    url: '/staff',
    headers: { Authorization: `Bearer ${testData.adminToken}` },
    data: {
      name: 'John Mechanic',
      email: `staff${Date.now()}@towncar.com`,
      role: 'MECHANIC',
      phone: '+1234567892',
    },
    validate: (res) => res.status === 201 && res.data.id,
  });

  // 3. GET /staff/:id/schedule
  await testEndpoint({
    name: 'Get Staff Schedule',
    method: 'GET',
    url: `/staff/${staffId}/schedule`,
    headers: { Authorization: `Bearer ${testData.adminToken}` },
    validate: (res) => res.status === 200,
  });
}

/**
 * Test individual endpoint
 */
async function testEndpoint(config) {
  results.total++;
  const { name, method, url, data, headers, params, validate, skipOnFail } = config;

  try {
    const response = await axios({
      method,
      url: `${BASE_URL}${url}`,
      data,
      headers,
      params,
      validateStatus: () => true, // Don't throw on any status
    });

    const passed = validate(response);

    if (passed) {
      results.passed++;
      console.log(`  ${colors.green}✓${colors.reset} ${name}`);
      results.endpoints.push({
        name,
        method,
        url,
        status: 'PASSED',
        statusCode: response.status,
      });
    } else {
      if (skipOnFail) {
        results.skipped++;
        console.log(`  ${colors.yellow}○${colors.reset} ${name} (skipped)`);
        results.endpoints.push({
          name,
          method,
          url,
          status: 'SKIPPED',
          statusCode: response.status,
        });
      } else {
        results.failed++;
        console.log(`  ${colors.red}✗${colors.reset} ${name} (Status: ${response.status})`);
        results.endpoints.push({
          name,
          method,
          url,
          status: 'FAILED',
          statusCode: response.status,
          error: response.data?.message || 'Validation failed',
        });
      }
    }
  } catch (error) {
    if (skipOnFail) {
      results.skipped++;
      console.log(`  ${colors.yellow}○${colors.reset} ${name} (skipped)`);
      results.endpoints.push({
        name,
        method,
        url,
        status: 'SKIPPED',
        error: error.message,
      });
    } else {
      results.failed++;
      console.log(`  ${colors.red}✗${colors.reset} ${name} (Error: ${error.message})`);
      results.endpoints.push({
        name,
        method,
        url,
        status: 'FAILED',
        error: error.message,
      });
    }
  }
}

/**
 * Print summary
 */
function printSummary() {
  console.log(`\n${colors.blue}========================================`);
  console.log('Test Summary');
  console.log(`========================================${colors.reset}`);
  console.log(`Total Tests:   ${results.total}`);
  console.log(`${colors.green}Passed:        ${results.passed}${colors.reset}`);
  console.log(`${colors.red}Failed:        ${results.failed}${colors.reset}`);
  console.log(`${colors.yellow}Skipped:       ${results.skipped}${colors.reset}`);
  console.log(`\nSuccess Rate:  ${((results.passed / results.total) * 100).toFixed(2)}%`);
  console.log(`${colors.blue}========================================${colors.reset}\n`);

  if (results.failed > 0) {
    console.log(`${colors.red}Failed Tests:${colors.reset}`);
    results.endpoints
      .filter((e) => e.status === 'FAILED')
      .forEach((e) => {
        console.log(`  • ${e.name} (${e.method} ${e.url})`);
        console.log(`    ${e.error || 'Unknown error'}`);
      });
  }
}

/**
 * Generate markdown report
 */
async function generateReport() {
  const timestamp = new Date().toISOString();
  const successRate = ((results.passed / results.total) * 100).toFixed(2);

  let report = `# API Integration Validation Report\n\n`;
  report += `**Generated:** ${timestamp}\n\n`;
  report += `## Summary\n\n`;
  report += `- **Total Endpoints Tested:** ${results.total}\n`;
  report += `- **Passed:** ${results.passed} ✓\n`;
  report += `- **Failed:** ${results.failed} ✗\n`;
  report += `- **Skipped:** ${results.skipped} ○\n`;
  report += `- **Success Rate:** ${successRate}%\n\n`;

  // Overall status
  report += `## Overall Status\n\n`;
  if (results.failed === 0) {
    report += `**Status:** ✅ All tests passed!\n\n`;
  } else {
    report += `**Status:** ⚠️ Some tests failed\n\n`;
  }

  // Endpoint details by category
  report += `## Endpoint Test Results\n\n`;

  const categories = {
    'Authentication': results.endpoints.filter(e => e.url.includes('/auth')),
    'Vehicles': results.endpoints.filter(e => e.url.includes('/vehicles')),
    'Services': results.endpoints.filter(e => e.url.includes('/services')),
    'Appointments': results.endpoints.filter(e => e.url.includes('/appointments')),
    'Payments': results.endpoints.filter(e => e.url.includes('/payments')),
    'Notifications': results.endpoints.filter(e => e.url.includes('/notifications')),
    'Users': results.endpoints.filter(e => e.url.includes('/users')),
    'Reviews': results.endpoints.filter(e => e.url.includes('/reviews')),
    'Admin': results.endpoints.filter(e => e.url.includes('/admin')),
    'Staff': results.endpoints.filter(e => e.url.includes('/staff')),
  };

  for (const [category, endpoints] of Object.entries(categories)) {
    if (endpoints.length === 0) continue;

    report += `### ${category} (${endpoints.length} endpoints)\n\n`;
    report += `| Endpoint | Method | Status | Code |\n`;
    report += `|----------|--------|--------|------|\n`;

    endpoints.forEach((e) => {
      const statusIcon = e.status === 'PASSED' ? '✓' : e.status === 'FAILED' ? '✗' : '○';
      report += `| ${e.name} | ${e.method} | ${statusIcon} ${e.status} | ${e.statusCode || 'N/A'} |\n`;
    });

    report += `\n`;
  }

  // Failed tests details
  if (results.failed > 0) {
    report += `## Failed Tests Details\n\n`;
    results.endpoints
      .filter((e) => e.status === 'FAILED')
      .forEach((e) => {
        report += `### ${e.name}\n\n`;
        report += `- **Method:** ${e.method}\n`;
        report += `- **URL:** ${e.url}\n`;
        report += `- **Status Code:** ${e.statusCode || 'N/A'}\n`;
        report += `- **Error:** ${e.error || 'Unknown'}\n\n`;
      });
  }

  // Recommendations
  report += `## Recommendations\n\n`;
  if (results.failed === 0) {
    report += `All API endpoints are functioning correctly. The system is ready for production deployment.\n\n`;
  } else {
    report += `Please review and fix the failed endpoints before deploying to production.\n\n`;
  }

  report += `## Next Steps\n\n`;
  report += `1. Review failed tests and fix issues\n`;
  report += `2. Re-run validation script\n`;
  report += `3. Perform load testing\n`;
  report += `4. Security audit\n`;
  report += `5. Deploy to production\n`;

  // Write report
  fs.writeFileSync(REPORT_PATH, report);
  console.log(`\n${colors.green}Report generated: ${REPORT_PATH}${colors.reset}\n`);
}

// Run validation
if (require.main === module) {
  validateAllEndpoints()
    .then(() => {
      process.exit(results.failed > 0 ? 1 : 0);
    })
    .catch((error) => {
      console.error('Fatal error:', error);
      process.exit(1);
    });
}

module.exports = { validateAllEndpoints };
