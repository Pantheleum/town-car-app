import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate } from 'k6/metrics';

// Custom metrics
const errorRate = new Rate('errors');

// Test configuration
export const options = {
  stages: [
    { duration: '2m', target: 50 }, // Ramp up to 50 users
    { duration: '5m', target: 50 }, // Stay at 50 users
    { duration: '2m', target: 100 }, // Ramp up to 100 users
    { duration: '5m', target: 100 }, // Stay at 100 users
    { duration: '2m', target: 0 }, // Ramp down to 0 users
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'], // 95% of requests should be below 500ms
    http_req_failed: ['rate<0.1'], // Less than 10% of requests should fail
    errors: ['rate<0.1'], // Error rate should be less than 10%
  },
};

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

// Test data
const testUsers = [
  { email: 'customer@test.com', password: 'Customer123!@#' },
  { email: 'staff@test.com', password: 'Staff123!@#' },
];

// Helper function to login and get token
function login(email, password) {
  const loginRes = http.post(
    `${BASE_URL}/api/auth/login`,
    JSON.stringify({
      email: email,
      password: password,
    }),
    {
      headers: { 'Content-Type': 'application/json' },
    }
  );

  const success = check(loginRes, {
    'login status is 200': (r) => r.status === 200,
    'login returns token': (r) => r.json('token') !== undefined,
  });

  if (!success) {
    errorRate.add(1);
    return null;
  }

  return loginRes.json('token');
}

// Test scenarios
export default function () {
  // Select random user
  const user = testUsers[Math.floor(Math.random() * testUsers.length)];

  // Scenario 1: Authentication
  const token = login(user.email, user.password);

  if (!token) {
    sleep(1);
    return;
  }

  const authHeaders = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };

  // Scenario 2: Browse Services
  const servicesRes = http.get(`${BASE_URL}/api/services`, {
    headers: authHeaders,
  });

  check(servicesRes, {
    'services status is 200': (r) => r.status === 200,
    'services returned': (r) => r.json('services') !== undefined,
  }) || errorRate.add(1);

  sleep(1);

  // Scenario 3: Get User Profile
  const profileRes = http.get(`${BASE_URL}/api/users/profile`, {
    headers: authHeaders,
  });

  check(profileRes, {
    'profile status is 200': (r) => r.status === 200,
    'profile has email': (r) => r.json('email') !== undefined,
  }) || errorRate.add(1);

  sleep(1);

  // Scenario 4: Get Vehicles (for customers)
  if (user.email.includes('customer')) {
    const vehiclesRes = http.get(`${BASE_URL}/api/vehicles`, {
      headers: authHeaders,
    });

    check(vehiclesRes, {
      'vehicles status is 200': (r) => r.status === 200,
      'vehicles is array': (r) => Array.isArray(r.json('vehicles')),
    }) || errorRate.add(1);

    sleep(1);
  }

  // Scenario 5: Get Appointments
  const appointmentsRes = http.get(`${BASE_URL}/api/appointments`, {
    headers: authHeaders,
  });

  check(appointmentsRes, {
    'appointments status is 200': (r) => r.status === 200,
    'appointments is array': (r) => Array.isArray(r.json('appointments')),
  }) || errorRate.add(1);

  sleep(1);

  // Scenario 6: Check Service Availability
  const availabilityRes = http.post(
    `${BASE_URL}/api/appointments/check-availability`,
    JSON.stringify({
      serviceId: '1',
      date: new Date(Date.now() + 86400000).toISOString(), // Tomorrow
    }),
    {
      headers: authHeaders,
    }
  );

  check(availabilityRes, {
    'availability status is 200': (r) => r.status === 200,
    'availability returned': (r) => r.json('available') !== undefined,
  }) || errorRate.add(1);

  sleep(2);
}

// Stress test configuration
export const stressTest = {
  stages: [
    { duration: '1m', target: 100 },
    { duration: '3m', target: 100 },
    { duration: '1m', target: 200 },
    { duration: '3m', target: 200 },
    { duration: '1m', target: 300 },
    { duration: '3m', target: 300 },
    { duration: '2m', target: 0 },
  ],
  thresholds: {
    http_req_duration: ['p(95)<1000'],
    http_req_failed: ['rate<0.2'],
  },
};

// Spike test configuration
export const spikeTest = {
  stages: [
    { duration: '30s', target: 50 },
    { duration: '1m', target: 500 }, // Sudden spike
    { duration: '1m', target: 500 },
    { duration: '30s', target: 50 },
    { duration: '1m', target: 0 },
  ],
  thresholds: {
    http_req_duration: ['p(95)<2000'],
    http_req_failed: ['rate<0.3'],
  },
};

// Soak test configuration (long duration)
export const soakTest = {
  stages: [
    { duration: '5m', target: 100 },
    { duration: '1h', target: 100 }, // Long sustained load
    { duration: '5m', target: 0 },
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'],
    http_req_failed: ['rate<0.05'],
  },
};
