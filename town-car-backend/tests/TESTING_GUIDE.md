# Town Car Backend - Testing Guide

## Overview

This guide provides comprehensive information about testing the Town Car backend application. We use Jest for unit and integration testing, Supertest for API testing, and Artillery/k6 for load testing.

## Table of Contents

1. [Getting Started](#getting-started)
2. [Test Structure](#test-structure)
3. [Running Tests](#running-tests)
4. [Writing Tests](#writing-tests)
5. [Test Coverage](#test-coverage)
6. [Best Practices](#best-practices)
7. [Troubleshooting](#troubleshooting)

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL (for integration tests)
- npm or yarn

### Installation

```bash
cd town-car-backend
npm install
```

### Environment Setup

Create a `.env.test` file for test environment:

```env
NODE_ENV=test
DATABASE_URL="postgresql://user:password@localhost:5432/towncar_test"
JWT_SECRET="test-secret-key"
PORT=3001
```

## Test Structure

```
tests/
├── unit/                    # Unit tests
│   ├── auth.test.js
│   ├── vehicle.test.js
│   ├── service.test.js
│   ├── appointment.test.js
│   ├── payment.test.js
│   ├── notification.test.js
│   └── user.test.js
├── integration/             # Integration tests
│   ├── auth-flow.test.js
│   ├── booking-flow.test.js
│   ├── payment-flow.test.js
│   └── appointment-lifecycle.test.js
├── api/                     # API endpoint tests
│   ├── auth.api.test.js
│   ├── vehicles.api.test.js
│   ├── services.api.test.js
│   └── appointments.api.test.js
├── utils/                   # Test utilities
│   ├── testSetup.js
│   ├── testHelpers.js
│   ├── mockData.js
│   └── testDatabase.js
├── mocks/                   # Mock services
│   ├── mockStripe.js
│   ├── mockFirebase.js
│   ├── mockTwilio.js
│   ├── mockSendGrid.js
│   └── mockAWS.js
├── load/                    # Load testing
│   ├── artillery-config.yml
│   └── k6-script.js
└── setup.js                 # Global test setup

## Running Tests

### All Tests

```bash
npm test
```

### Unit Tests Only

```bash
npm test -- tests/unit
```

### Integration Tests Only

```bash
npm test -- tests/integration
```

### API Tests Only

```bash
npm test -- tests/api
```

### Specific Test File

```bash
npm test -- tests/unit/auth.test.js
```

### Watch Mode

```bash
npm run test:watch
```

### With Coverage

```bash
npm test -- --coverage
```

### Using Test Scripts

We provide convenient bash scripts:

```bash
# Run all tests
./scripts/test/run-backend-tests.sh all

# Run specific test type
./scripts/test/run-backend-tests.sh unit
./scripts/test/run-backend-tests.sh integration
./scripts/test/run-backend-tests.sh api

# Run with coverage
./scripts/test/run-backend-tests.sh coverage

# Watch mode
./scripts/test/run-backend-tests.sh watch
```

## Writing Tests

### Unit Test Example

```javascript
const { createTestUser, prisma } = require('../utils/testSetup');

describe('User Service', () => {
  beforeEach(async () => {
    await prisma.user.deleteMany();
  });

  test('should create a new user', async () => {
    const user = await createTestUser({
      email: 'test@example.com',
      password: 'Test123!@#',
    });

    expect(user).toHaveProperty('id');
    expect(user.email).toBe('test@example.com');
  });
});
```

### Integration Test Example

```javascript
const request = require('supertest');
const app = require('../../src/app');

describe('Authentication Flow', () => {
  test('should register and login', async () => {
    // Register
    const registerRes = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'test@example.com',
        password: 'Test123!@#',
        firstName: 'John',
        lastName: 'Doe',
        phone: '+1234567890',
      })
      .expect(201);

    expect(registerRes.body).toHaveProperty('token');

    // Login
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'test@example.com',
        password: 'Test123!@#',
      })
      .expect(200);

    expect(loginRes.body).toHaveProperty('token');
  });
});
```

### API Test Example

```javascript
const request = require('supertest');
const app = require('../../src/app');
const { generateTestToken } = require('../utils/testSetup');

describe('Vehicles API', () => {
  let token;

  beforeAll(() => {
    token = generateTestToken({ userId: '1', role: 'customer' });
  });

  test('GET /api/vehicles - should return user vehicles', async () => {
    const res = await request(app)
      .get('/api/vehicles')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(res.body).toHaveProperty('vehicles');
    expect(Array.isArray(res.body.vehicles)).toBe(true);
  });
});
```

### Using Test Helpers

```javascript
const {
  createTestVehicle,
  createTestService,
  createTestAppointment,
  createFutureDate,
  assertResponseStructure,
} = require('../utils/testHelpers');

test('should create appointment', async () => {
  const user = await createTestUser();
  const vehicle = await createTestVehicle(user.id);
  const service = await createTestService();

  const appointment = await createTestAppointment({
    userId: user.id,
    vehicleId: vehicle.id,
    serviceId: service.id,
    scheduledDate: createFutureDate(1),
  });

  expect(appointment).toBeDefined();
});
```

### Mocking External Services

```javascript
const { mockStripe } = require('../mocks/mockStripe');
const { mockSendGrid } = require('../mocks/mockSendGrid');

// Mock Stripe
jest.mock('stripe', () => ({
  __esModule: true,
  default: jest.fn(() => mockStripe),
}));

// Mock SendGrid
jest.mock('@sendgrid/mail', () => mockSendGrid);

test('should process payment', async () => {
  // Test payment logic with mocked Stripe
});
```

## Test Coverage

### Coverage Goals

- **Overall Coverage**: 80%+
- **Critical Paths**: 100%
- **Controllers**: 85%+
- **Services**: 85%+
- **Routes**: 90%+
- **Utilities**: 80%+

### Viewing Coverage

After running tests with coverage:

```bash
npm test -- --coverage
```

Open the HTML report:

```bash
# macOS
open coverage/lcov-report/index.html

# Linux
xdg-open coverage/lcov-report/index.html

# Windows
start coverage/lcov-report/index.html
```

### Coverage Reports

- **HTML**: `coverage/lcov-report/index.html`
- **LCOV**: `coverage/lcov.info`
- **Text**: Console output

## Load Testing

### Using Artillery

```bash
# Install Artillery
npm install -g artillery

# Run load test
cd tests/load
artillery run artillery-config.yml

# Generate HTML report
artillery run --output report.json artillery-config.yml
artillery report report.json
```

### Using k6

```bash
# Install k6
# macOS: brew install k6
# Linux: snap install k6

# Run load test
k6 run tests/load/k6-script.js

# Run stress test
k6 run --config tests/load/k6-script.js --test stressTest

# Run spike test
k6 run --config tests/load/k6-script.js --test spikeTest
```

## Best Practices

### 1. Test Isolation

- Each test should be independent
- Use `beforeEach` to reset state
- Clean up test data after tests

```javascript
beforeEach(async () => {
  await prisma.appointment.deleteMany();
  await prisma.vehicle.deleteMany();
  await prisma.user.deleteMany();
});
```

### 2. Descriptive Test Names

```javascript
// Good
test('should reject login with incorrect password', async () => {});

// Bad
test('login test', async () => {});
```

### 3. Arrange-Act-Assert Pattern

```javascript
test('should create appointment', async () => {
  // Arrange
  const user = await createTestUser();
  const vehicle = await createTestVehicle(user.id);

  // Act
  const appointment = await createTestAppointment({
    userId: user.id,
    vehicleId: vehicle.id,
  });

  // Assert
  expect(appointment).toBeDefined();
  expect(appointment.userId).toBe(user.id);
});
```

### 4. Test Edge Cases

- Empty inputs
- Invalid data
- Boundary conditions
- Error scenarios
- Concurrent operations

### 5. Use Test Helpers

Leverage utility functions to reduce boilerplate and maintain consistency.

### 6. Mock External Services

Always mock external APIs to ensure:
- Tests run offline
- Tests are fast
- Tests are reliable
- No external costs

### 7. Keep Tests Fast

- Use in-memory database when possible
- Minimize network calls
- Parallelize tests when appropriate

## Troubleshooting

### Database Connection Issues

```bash
# Check PostgreSQL is running
psql -U postgres -c "SELECT 1"

# Create test database
createdb towncar_test

# Run migrations
npm run prisma:migrate
```

### Port Already in Use

Change port in `.env.test`:

```env
PORT=3002
```

### Tests Timing Out

Increase Jest timeout:

```javascript
jest.setTimeout(10000); // 10 seconds
```

### Mock Not Working

Ensure mocks are set up before imports:

```javascript
jest.mock('stripe', () => mockStripe);
const stripe = require('stripe'); // Mock will be used
```

### Coverage Not Generated

Ensure `jest.config.js` has:

```javascript
collectCoverage: true,
coverageDirectory: 'coverage',
collectCoverageFrom: [
  'src/**/*.js',
  '!src/server.js',
],
```

## CI/CD Integration

Tests are automatically run in CI/CD pipeline:

```yaml
# .github/workflows/backend-tests.yml
- name: Run tests
  run: npm test

- name: Upload coverage
  uses: codecov/codecov-action@v2
```

## Resources

- [Jest Documentation](https://jestjs.io/)
- [Supertest Documentation](https://github.com/visionmedia/supertest)
- [Artillery Documentation](https://artillery.io/docs/)
- [k6 Documentation](https://k6.io/docs/)

## Support

For testing issues or questions:
- Check existing tests for examples
- Review this guide
- Contact the development team
