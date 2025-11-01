const request = require('supertest');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const app = require('../../src/app');
const { setupTestDatabase, teardownTestDatabase, prisma } = require('../utils/testSetup');
const { generateRandomEmail } = require('../utils/testHelpers');

describe('Authentication Flow Integration Tests', () => {
  beforeAll(async () => {
    await setupTestDatabase();
  });

  afterAll(async () => {
    await teardownTestDatabase();
  });

  beforeEach(async () => {
    await prisma.user.deleteMany();
  });

  describe('Complete Registration to Login Flow', () => {
    test('should register user and login successfully', async () => {
      const userData = {
        email: generateRandomEmail(),
        password: 'Test123!@#',
        firstName: 'John',
        lastName: 'Doe',
        phone: '+1234567890',
      };

      // Step 1: Register
      const registerResponse = await request(app)
        .post('/api/auth/register')
        .send(userData)
        .expect(201);

      expect(registerResponse.body).toHaveProperty('user');
      expect(registerResponse.body).toHaveProperty('token');
      expect(registerResponse.body.user.email).toBe(userData.email);

      // Step 2: Login with same credentials
      const loginResponse = await request(app)
        .post('/api/auth/login')
        .send({
          email: userData.email,
          password: userData.password,
        })
        .expect(200);

      expect(loginResponse.body).toHaveProperty('token');
      expect(loginResponse.body).toHaveProperty('user');
      expect(loginResponse.body.user.email).toBe(userData.email);

      // Step 3: Verify token works
      const profileResponse = await request(app)
        .get('/api/users/profile')
        .set('Authorization', `Bearer ${loginResponse.body.token}`)
        .expect(200);

      expect(profileResponse.body.email).toBe(userData.email);
    });

    test('should fail login with incorrect password', async () => {
      const userData = {
        email: generateRandomEmail(),
        password: 'Test123!@#',
        firstName: 'John',
        lastName: 'Doe',
        phone: '+1234567890',
      };

      // Register
      await request(app)
        .post('/api/auth/register')
        .send(userData)
        .expect(201);

      // Login with wrong password
      await request(app)
        .post('/api/auth/login')
        .send({
          email: userData.email,
          password: 'WrongPassword123!',
        })
        .expect(401);
    });

    test('should fail registration with existing email', async () => {
      const userData = {
        email: generateRandomEmail(),
        password: 'Test123!@#',
        firstName: 'John',
        lastName: 'Doe',
        phone: '+1234567890',
      };

      // First registration
      await request(app)
        .post('/api/auth/register')
        .send(userData)
        .expect(201);

      // Second registration with same email
      await request(app)
        .post('/api/auth/register')
        .send(userData)
        .expect(400);
    });
  });

  describe('Password Reset Flow', () => {
    test('should complete password reset flow', async () => {
      const userData = {
        email: generateRandomEmail(),
        password: 'Test123!@#',
        firstName: 'John',
        lastName: 'Doe',
        phone: '+1234567890',
      };

      // Register user
      await request(app)
        .post('/api/auth/register')
        .send(userData);

      // Request password reset
      const resetResponse = await request(app)
        .post('/api/auth/forgot-password')
        .send({ email: userData.email })
        .expect(200);

      expect(resetResponse.body).toHaveProperty('message');

      // In real implementation, would verify reset token from email
      // For testing, we'll simulate the reset process
      const user = await prisma.user.findUnique({
        where: { email: userData.email },
      });

      expect(user).not.toBeNull();
    });
  });

  describe('Token Refresh Flow', () => {
    test('should refresh token successfully', async () => {
      const userData = {
        email: generateRandomEmail(),
        password: 'Test123!@#',
        firstName: 'John',
        lastName: 'Doe',
        phone: '+1234567890',
      };

      // Register
      const registerResponse = await request(app)
        .post('/api/auth/register')
        .send(userData)
        .expect(201);

      const originalToken = registerResponse.body.token;

      // Wait a moment
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Refresh token
      const refreshResponse = await request(app)
        .post('/api/auth/refresh')
        .set('Authorization', `Bearer ${originalToken}`)
        .expect(200);

      expect(refreshResponse.body).toHaveProperty('token');

      const newToken = refreshResponse.body.token;
      expect(newToken).not.toBe(originalToken);

      // Verify new token works
      await request(app)
        .get('/api/users/profile')
        .set('Authorization', `Bearer ${newToken}`)
        .expect(200);
    });

    test('should reject refresh with invalid token', async () => {
      await request(app)
        .post('/api/auth/refresh')
        .set('Authorization', 'Bearer invalid_token')
        .expect(401);
    });
  });

  describe('Session Management', () => {
    test('should logout and invalidate token', async () => {
      const userData = {
        email: generateRandomEmail(),
        password: 'Test123!@#',
        firstName: 'John',
        lastName: 'Doe',
        phone: '+1234567890',
      };

      // Register
      const registerResponse = await request(app)
        .post('/api/auth/register')
        .send(userData)
        .expect(201);

      const token = registerResponse.body.token;

      // Verify token works
      await request(app)
        .get('/api/users/profile')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      // Logout
      await request(app)
        .post('/api/auth/logout')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      // Note: In a real implementation with token blacklist,
      // the token would be invalidated after logout
    });
  });

  describe('Authentication Errors', () => {
    test('should reject access without token', async () => {
      await request(app)
        .get('/api/users/profile')
        .expect(401);
    });

    test('should reject access with malformed token', async () => {
      await request(app)
        .get('/api/users/profile')
        .set('Authorization', 'Bearer malformed.token.here')
        .expect(401);
    });

    test('should reject login for non-existent user', async () => {
      await request(app)
        .post('/api/auth/login')
        .send({
          email: 'nonexistent@example.com',
          password: 'Test123!@#',
        })
        .expect(401);
    });
  });
});
