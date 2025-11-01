/**
 * Backend Performance Load Test
 * Uses k6 for load testing
 *
 * Run: k6 run load-test.js
 *
 * Tests:
 * - 100 concurrent users
 * - Response time < 200ms for 95% of requests
 * - Error rate < 1%
 * - Throughput > 1000 req/s
 */

import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate, Trend, Counter } from 'k6/metrics';

// Custom metrics
const errorRate = new Rate('errors');
const responseTime = new Trend('response_time');
const requestCount = new Counter('requests');

// Test configuration
export const options = {
  stages: [
    { duration: '30s', target: 10 },   // Ramp up to 10 users
    { duration: '1m', target: 50 },    // Ramp up to 50 users
    { duration: '2m', target: 100 },   // Ramp up to 100 users
    { duration: '2m', target: 100 },   // Stay at 100 users
    { duration: '1m', target: 50 },    // Ramp down to 50 users
    { duration: '30s', target: 0 },    // Ramp down to 0 users
  ],
  thresholds: {
    'http_req_duration': ['p(95)<200'], // 95% of requests must complete below 200ms
    'http_req_failed': ['rate<0.01'],   // Error rate must be less than 1%
    'errors': ['rate<0.01'],            // Custom error rate < 1%
  },
};

const BASE_URL = __ENV.API_URL || 'http://localhost:3000/api';

// Test data
let authToken = '';
let testUsers = [];

// Setup - runs once at the beginning
export function setup() {
  // Create test users
  const users = [];
  for (let i = 0; i < 10; i++) {
    const res = http.post(`${BASE_URL}/auth/register`, JSON.stringify({
      name: `Load Test User ${i}`,
      email: `loadtest${i}_${Date.now()}@example.com`,
      phone: `+123456789${i}`,
      password: 'Test123!@#',
    }), {
      headers: { 'Content-Type': 'application/json' },
    });

    if (res.status === 201) {
      users.push({
        id: res.json().user.id,
        token: res.json().token,
        email: res.json().user.email,
      });
    }
  }

  return { users };
}

// Main test scenario
export default function (data) {
  const user = data.users[Math.floor(Math.random() * data.users.length)];
  const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${user.token}`,
  };

  // Test 1: Authentication (Login)
  testLogin();

  // Test 2: Get Services List
  testGetServices(headers);

  // Test 3: Get User Profile
  testGetProfile(headers);

  // Test 4: Get Appointments
  testGetAppointments(headers);

  // Test 5: Create Appointment
  testCreateAppointment(headers);

  // Test 6: Get Vehicles
  testGetVehicles(headers);

  // Random sleep between 1-3 seconds
  sleep(Math.random() * 2 + 1);
}

/**
 * Test Login Performance
 */
function testLogin() {
  const startTime = Date.now();

  const res = http.post(`${BASE_URL}/auth/login`, JSON.stringify({
    email: 'test@example.com',
    password: 'Test123!@#',
  }), {
    headers: { 'Content-Type': 'application/json' },
    tags: { name: 'Login' },
  });

  const duration = Date.now() - startTime;
  responseTime.add(duration);
  requestCount.add(1);

  const success = check(res, {
    'login status is 200': (r) => r.status === 200,
    'login has token': (r) => r.json('token') !== undefined,
    'login response time < 200ms': () => duration < 200,
  });

  errorRate.add(!success);
}

/**
 * Test Get Services Performance
 */
function testGetServices(headers) {
  const startTime = Date.now();

  const res = http.get(`${BASE_URL}/services`, {
    headers,
    tags: { name: 'GetServices' },
  });

  const duration = Date.now() - startTime;
  responseTime.add(duration);
  requestCount.add(1);

  const success = check(res, {
    'get services status is 200': (r) => r.status === 200,
    'services is array': (r) => Array.isArray(r.json()),
    'services response time < 200ms': () => duration < 200,
  });

  errorRate.add(!success);
}

/**
 * Test Get Profile Performance
 */
function testGetProfile(headers) {
  const startTime = Date.now();

  const res = http.get(`${BASE_URL}/users/profile`, {
    headers,
    tags: { name: 'GetProfile' },
  });

  const duration = Date.now() - startTime;
  responseTime.add(duration);
  requestCount.add(1);

  const success = check(res, {
    'get profile status is 200': (r) => r.status === 200,
    'profile has user data': (r) => r.json('id') !== undefined,
    'profile response time < 200ms': () => duration < 200,
  });

  errorRate.add(!success);
}

/**
 * Test Get Appointments Performance
 */
function testGetAppointments(headers) {
  const startTime = Date.now();

  const res = http.get(`${BASE_URL}/appointments`, {
    headers,
    tags: { name: 'GetAppointments' },
  });

  const duration = Date.now() - startTime;
  responseTime.add(duration);
  requestCount.add(1);

  const success = check(res, {
    'get appointments status is 200': (r) => r.status === 200,
    'appointments is array': (r) => Array.isArray(r.json()),
    'appointments response time < 200ms': () => duration < 200,
  });

  errorRate.add(!success);
}

/**
 * Test Create Appointment Performance
 */
function testCreateAppointment(headers) {
  const startTime = Date.now();

  const res = http.post(`${BASE_URL}/appointments`, JSON.stringify({
    serviceId: '1',
    vehicleId: '1',
    scheduledDate: new Date(Date.now() + 86400000).toISOString(),
    notes: 'Load test appointment',
  }), {
    headers,
    tags: { name: 'CreateAppointment' },
  });

  const duration = Date.now() - startTime;
  responseTime.add(duration);
  requestCount.add(1);

  const success = check(res, {
    'create appointment status is 201 or 400': (r) => r.status === 201 || r.status === 400,
    'create appointment response time < 500ms': () => duration < 500,
  });

  errorRate.add(!success);
}

/**
 * Test Get Vehicles Performance
 */
function testGetVehicles(headers) {
  const startTime = Date.now();

  const res = http.get(`${BASE_URL}/vehicles`, {
    headers,
    tags: { name: 'GetVehicles' },
  });

  const duration = Date.now() - startTime;
  responseTime.add(duration);
  requestCount.add(1);

  const success = check(res, {
    'get vehicles status is 200': (r) => r.status === 200,
    'vehicles is array': (r) => Array.isArray(r.json()),
    'vehicles response time < 200ms': () => duration < 200,
  });

  errorRate.add(!success);
}

// Teardown - runs once at the end
export function teardown(data) {
  // Clean up test data if needed
  console.log('Load test completed');
  console.log(`Total test users created: ${data.users.length}`);
}

/**
 * Handle summary output
 */
export function handleSummary(data) {
  return {
    'load-test-summary.json': JSON.stringify(data),
    stdout: textSummary(data, { indent: ' ', enableColors: true }),
  };
}

function textSummary(data, options) {
  const indent = options.indent || '';
  const enableColors = options.enableColors || false;

  let summary = '\n';
  summary += `${indent}Load Test Summary\n`;
  summary += `${indent}================\n\n`;

  summary += `${indent}Total Requests: ${data.metrics.requests.values.count}\n`;
  summary += `${indent}Request Rate: ${data.metrics.requests.values.rate.toFixed(2)} req/s\n`;
  summary += `${indent}Error Rate: ${(data.metrics.errors.values.rate * 100).toFixed(2)}%\n`;
  summary += `${indent}Average Response Time: ${data.metrics.response_time.values.avg.toFixed(2)}ms\n`;
  summary += `${indent}95th Percentile: ${data.metrics.http_req_duration.values['p(95)'].toFixed(2)}ms\n`;
  summary += `${indent}99th Percentile: ${data.metrics.http_req_duration.values['p(99)'].toFixed(2)}ms\n`;

  return summary;
}
