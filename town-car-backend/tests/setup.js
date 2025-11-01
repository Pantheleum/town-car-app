// Test setup file
// This file runs before each test suite

require('dotenv').config({ path: '.env.test' });

// Set test environment
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-key';
process.env.JWT_REFRESH_SECRET = 'test-refresh-secret-key';

// Global test timeout
jest.setTimeout(10000);

// Mock logger in tests
jest.mock('../src/config/logger', () => ({
  info: jest.fn(),
  error: jest.fn(),
  warn: jest.fn(),
  debug: jest.fn(),
}));

// Global beforeAll
beforeAll(() => {
  console.log('Starting tests...');
});

// Global afterAll
afterAll(() => {
  console.log('Tests completed!');
});
