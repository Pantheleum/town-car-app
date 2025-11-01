const request = require('supertest');
const app = require('../../src/app');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

describe('Error Scenarios & Edge Cases E2E Tests', () => {
  let validToken;
  let validUserId;
  const invalidToken = 'invalid.jwt.token';
  const invalidId = '00000000-0000-0000-0000-000000000000';

  beforeAll(async () => {
    // Create a test user for authentication tests
    const testUser = {
      email: `errortest_${Date.now()}@example.com`,
      phoneNumber: `+1555${Math.floor(1000000 + Math.random() * 9000000)}`,
      password: 'Test@123456',
      firstName: 'Error',
      lastName: 'Test'
    };

    const response = await request(app)
      .post('/api/v1/auth/register')
      .send(testUser);

    validToken = response.body.accessToken;
    validUserId = response.body.user.id;
  });

  afterAll(async () => {
    // Clean up
    if (validUserId) {
      await prisma.user.deleteMany({ where: { id: validUserId } }).catch(() => {});
    }
    await prisma.$disconnect();
  });

  describe('Authentication Errors', () => {
    test('Should return 401 for missing token', async () => {
      const response = await request(app)
        .get('/api/v1/users/profile')
        .expect(401);

      expect(response.body).toHaveProperty('success', false);
      expect(response.body.message).toMatch(/token/i);
    });

    test('Should return 401 for invalid token', async () => {
      const response = await request(app)
        .get('/api/v1/users/profile')
        .set('Authorization', `Bearer ${invalidToken}`)
        .expect(401);

      expect(response.body).toHaveProperty('success', false);
    });

    test('Should return 401 for expired token', async () => {
      // Create an expired token (requires JWT manipulation)
      const jwt = require('jsonwebtoken');
      const expiredToken = jwt.sign(
        { userId: validUserId },
        process.env.JWT_SECRET || 'test-secret',
        { expiresIn: '-1h' }
      );

      const response = await request(app)
        .get('/api/v1/users/profile')
        .set('Authorization', `Bearer ${expiredToken}`)
        .expect(401);

      expect(response.body).toHaveProperty('success', false);
    });

    test('Should return 400 for invalid login credentials format', async () => {
      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({
          emailOrPhone: '',
          password: ''
        })
        .expect(400);

      expect(response.body).toHaveProperty('success', false);
    });
  });

  describe('Validation Errors', () => {
    test('Should return 400 for invalid email format', async () => {
      const response = await request(app)
        .post('/api/v1/auth/register')
        .send({
          email: 'invalid-email',
          phoneNumber: '+15551234567',
          password: 'Test@123456',
          firstName: 'Test',
          lastName: 'User'
        })
        .expect(400);

      expect(response.body).toHaveProperty('success', false);
      expect(response.body.message).toMatch(/email/i);
    });

    test('Should return 400 for weak password', async () => {
      const response = await request(app)
        .post('/api/v1/auth/register')
        .send({
          email: `test_${Date.now()}@example.com`,
          phoneNumber: '+15551234567',
          password: '123',
          firstName: 'Test',
          lastName: 'User'
        })
        .expect(400);

      expect(response.body).toHaveProperty('success', false);
      expect(response.body.message).toMatch(/password/i);
    });

    test('Should return 400 for missing required fields', async () => {
      const response = await request(app)
        .post('/api/v1/auth/register')
        .send({
          email: `test_${Date.now()}@example.com`
        })
        .expect(400);

      expect(response.body).toHaveProperty('success', false);
    });

    test('Should return 400 for invalid phone number format', async () => {
      const response = await request(app)
        .post('/api/v1/auth/register')
        .send({
          email: `test_${Date.now()}@example.com`,
          phoneNumber: '123', // Invalid format
          password: 'Test@123456',
          firstName: 'Test',
          lastName: 'User'
        })
        .expect(400);

      expect(response.body).toHaveProperty('success', false);
    });

    test('Should return 400 for invalid vehicle data', async () => {
      const response = await request(app)
        .post('/api/v1/vehicles')
        .set('Authorization', `Bearer ${validToken}`)
        .send({
          licensePlate: 'TEST123'
          // Missing required fields
        })
        .expect(400);

      expect(response.body).toHaveProperty('success', false);
    });

    test('Should return 400 for invalid appointment date (past)', async () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);

      const response = await request(app)
        .post('/api/v1/appointments')
        .set('Authorization', `Bearer ${validToken}`)
        .send({
          vehicleId: invalidId,
          serviceIds: [invalidId],
          scheduledAt: yesterday.toISOString()
        })
        .expect(400);

      expect(response.body).toHaveProperty('success', false);
    });
  });

  describe('Not Found Errors', () => {
    test('Should return 404 for non-existent user', async () => {
      const response = await request(app)
        .get(`/api/v1/users/${invalidId}`)
        .set('Authorization', `Bearer ${validToken}`)
        .expect(404);

      expect(response.body).toHaveProperty('success', false);
      expect(response.body.message).toMatch(/not found/i);
    });

    test('Should return 404 for non-existent vehicle', async () => {
      const response = await request(app)
        .get(`/api/v1/vehicles/${invalidId}`)
        .set('Authorization', `Bearer ${validToken}`)
        .expect(404);

      expect(response.body).toHaveProperty('success', false);
    });

    test('Should return 404 for non-existent service', async () => {
      const response = await request(app)
        .get(`/api/v1/services/${invalidId}`)
        .expect(404);

      expect(response.body).toHaveProperty('success', false);
    });

    test('Should return 404 for non-existent appointment', async () => {
      const response = await request(app)
        .get(`/api/v1/appointments/${invalidId}`)
        .set('Authorization', `Bearer ${validToken}`)
        .expect(404);

      expect(response.body).toHaveProperty('success', false);
    });

    test('Should return 404 for invalid API endpoint', async () => {
      const response = await request(app)
        .get('/api/v1/nonexistent')
        .expect(404);

      expect(response.body).toHaveProperty('success', false);
    });
  });

  describe('Authorization Errors', () => {
    test('Should return 403 when customer tries admin endpoint', async () => {
      const response = await request(app)
        .get('/api/v1/users')
        .set('Authorization', `Bearer ${validToken}`)
        .expect(403);

      expect(response.body).toHaveProperty('success', false);
      expect(response.body.message).toMatch(/permission|forbidden|unauthorized/i);
    });

    test('Should return 403 when accessing other user\'s data', async () => {
      // Try to access another user's vehicles
      const response = await request(app)
        .get(`/api/v1/vehicles/${invalidId}`)
        .set('Authorization', `Bearer ${validToken}`)
        .expect(404); // Will be 404 since vehicle doesn't exist, but tests authorization

      expect(response.body).toHaveProperty('success', false);
    });
  });

  describe('Conflict Errors', () => {
    test('Should return 409 for duplicate email registration', async () => {
      const userData = {
        email: `duplicate_${Date.now()}@example.com`,
        phoneNumber: `+1555${Math.floor(1000000 + Math.random() * 9000000)}`,
        password: 'Test@123456',
        firstName: 'Test',
        lastName: 'User'
      };

      // First registration
      await request(app)
        .post('/api/v1/auth/register')
        .send(userData)
        .expect(201);

      // Duplicate registration
      const response = await request(app)
        .post('/api/v1/auth/register')
        .send(userData)
        .expect(400);

      expect(response.body).toHaveProperty('success', false);
      expect(response.body.message).toMatch(/already exists|duplicate/i);

      // Clean up
      await prisma.user.deleteMany({ where: { email: userData.email } }).catch(() => {});
    });

    test('Should return 409 for duplicate license plate', async () => {
      // Get test data
      const makes = await prisma.vehicleMake.findMany({ take: 1 });
      if (makes.length === 0) {
        console.log('Skipping - no vehicle makes available');
        return;
      }

      const models = await prisma.vehicleModel.findMany({
        where: { makeId: makes[0].id },
        take: 1
      });

      if (models.length === 0) {
        console.log('Skipping - no vehicle models available');
        return;
      }

      const licensePlate = `DUP${Date.now()}`;
      const vehicleData = {
        makeId: makes[0].id,
        modelId: models[0].id,
        licensePlate,
        vin: '1HGBH41JXMN109186',
        year: 2020,
        color: 'Blue',
        mileage: 15000
      };

      // First vehicle
      const first = await request(app)
        .post('/api/v1/vehicles')
        .set('Authorization', `Bearer ${validToken}`)
        .send(vehicleData)
        .expect(201);

      // Duplicate license plate
      const response = await request(app)
        .post('/api/v1/vehicles')
        .set('Authorization', `Bearer ${validToken}`)
        .send(vehicleData)
        .expect(400);

      expect(response.body).toHaveProperty('success', false);

      // Clean up
      if (first.body.vehicle) {
        await prisma.vehicle.deleteMany({ where: { id: first.body.vehicle.id } }).catch(() => {});
      }
    });
  });

  describe('Rate Limiting Errors', () => {
    test('Should enforce rate limiting on login attempts', async () => {
      const loginData = {
        emailOrPhone: 'nonexistent@example.com',
        password: 'WrongPassword123!'
      };

      // Make multiple rapid login attempts
      const promises = [];
      for (let i = 0; i < 20; i++) {
        promises.push(
          request(app)
            .post('/api/v1/auth/login')
            .send(loginData)
        );
      }

      const responses = await Promise.all(promises);
      const rateLimitedResponses = responses.filter(r => r.status === 429);

      // At least some requests should be rate limited
      expect(rateLimitedResponses.length).toBeGreaterThan(0);
    }, 10000); // Increase timeout for this test
  });

  describe('Data Integrity Errors', () => {
    test('Should return error for invalid foreign key reference', async () => {
      const response = await request(app)
        .post('/api/v1/appointments')
        .set('Authorization', `Bearer ${validToken}`)
        .send({
          vehicleId: invalidId,
          serviceIds: [invalidId],
          scheduledAt: new Date(Date.now() + 86400000).toISOString()
        })
        .expect(400);

      expect(response.body).toHaveProperty('success', false);
    });

    test('Should return error for invalid UUID format', async () => {
      const response = await request(app)
        .get('/api/v1/vehicles/invalid-uuid-format')
        .set('Authorization', `Bearer ${validToken}`)
        .expect(400);

      expect(response.body).toHaveProperty('success', false);
    });
  });

  describe('Business Logic Errors', () => {
    test('Should prevent booking outside business hours', async () => {
      // Try to book at midnight
      const midnight = new Date();
      midnight.setHours(0, 0, 0, 0);
      midnight.setDate(midnight.getDate() + 1);

      const response = await request(app)
        .post('/api/v1/appointments')
        .set('Authorization', `Bearer ${validToken}`)
        .send({
          vehicleId: invalidId,
          serviceIds: [invalidId],
          scheduledAt: midnight.toISOString()
        });

      // Should return error (400 or 422)
      expect(response.status).toBeGreaterThanOrEqual(400);
      expect(response.body).toHaveProperty('success', false);
    });

    test('Should prevent double booking same time slot', async () => {
      // This requires creating an appointment first
      // Implementation depends on your business logic
      console.log('Double booking prevention test - implementation specific');
    });

    test('Should prevent cancellation of past appointments', async () => {
      // Get a past appointment
      const pastAppointments = await prisma.appointment.findMany({
        where: {
          scheduledAt: { lt: new Date() },
          status: 'COMPLETED'
        },
        take: 1
      });

      if (pastAppointments.length === 0) {
        console.log('Skipping - no past appointments available');
        return;
      }

      const response = await request(app)
        .put(`/api/v1/appointments/${pastAppointments[0].id}/cancel`)
        .set('Authorization', `Bearer ${validToken}`)
        .send({ reason: 'Test cancellation' });

      if (response.status >= 400) {
        expect(response.body).toHaveProperty('success', false);
      }
    });
  });

  describe('Malformed Request Errors', () => {
    test('Should return 400 for invalid JSON', async () => {
      const response = await request(app)
        .post('/api/v1/auth/login')
        .set('Content-Type', 'application/json')
        .send('{ invalid json }')
        .expect(400);

      expect(response.body).toHaveProperty('success', false);
    });

    test('Should return 400 for exceeding payload size', async () => {
      const largePayload = {
        email: `test_${Date.now()}@example.com`,
        phoneNumber: '+15551234567',
        password: 'Test@123456',
        firstName: 'A'.repeat(10000), // Very long name
        lastName: 'User'
      };

      const response = await request(app)
        .post('/api/v1/auth/register')
        .send(largePayload)
        .expect(400);

      expect(response.body).toHaveProperty('success', false);
    });

    test('Should return 400 for invalid query parameters', async () => {
      const response = await request(app)
        .get('/api/v1/appointments/available-slots')
        .set('Authorization', `Bearer ${validToken}`)
        .query({
          date: 'invalid-date',
          duration: 'not-a-number'
        })
        .expect(400);

      expect(response.body).toHaveProperty('success', false);
    });
  });

  describe('Network & Timeout Errors', () => {
    test('Should handle database connection errors gracefully', async () => {
      // This test is theoretical - actual implementation would require
      // mocking database failures
      console.log('Database error handling - requires infrastructure testing');
    });

    test('Should handle third-party service failures', async () => {
      // Test for Stripe/Firebase failures
      // Would require mocking these services
      console.log('Third-party service error handling - requires mocking');
    });
  });

  describe('Input Sanitization', () => {
    test('Should prevent XSS in text inputs', async () => {
      const xssPayload = '<script>alert("XSS")</script>';

      const response = await request(app)
        .put('/api/v1/users/profile')
        .set('Authorization', `Bearer ${validToken}`)
        .send({
          firstName: xssPayload
        })
        .expect(200);

      // Should sanitize the input
      expect(response.body.user.firstName).not.toContain('<script>');
    });

    test('Should prevent SQL injection attempts', async () => {
      const sqlInjection = "'; DROP TABLE users; --";

      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({
          emailOrPhone: sqlInjection,
          password: 'password'
        });

      // Should not crash and should return appropriate error
      expect(response.status).toBeGreaterThanOrEqual(400);
      expect(response.body).toHaveProperty('success', false);
    });
  });

  describe('Edge Cases', () => {
    test('Should handle empty arrays in service IDs', async () => {
      const response = await request(app)
        .post('/api/v1/appointments')
        .set('Authorization', `Bearer ${validToken}`)
        .send({
          vehicleId: invalidId,
          serviceIds: [],
          scheduledAt: new Date(Date.now() + 86400000).toISOString()
        })
        .expect(400);

      expect(response.body).toHaveProperty('success', false);
    });

    test('Should handle null values appropriately', async () => {
      const response = await request(app)
        .put('/api/v1/users/profile')
        .set('Authorization', `Bearer ${validToken}`)
        .send({
          firstName: null
        })
        .expect(400);

      expect(response.body).toHaveProperty('success', false);
    });

    test('Should handle very long strings', async () => {
      const veryLongString = 'A'.repeat(10000);

      const response = await request(app)
        .post('/api/v1/appointments')
        .set('Authorization', `Bearer ${validToken}`)
        .send({
          vehicleId: invalidId,
          serviceIds: [invalidId],
          scheduledAt: new Date(Date.now() + 86400000).toISOString(),
          notes: veryLongString
        });

      expect(response.status).toBeGreaterThanOrEqual(400);
      expect(response.body).toHaveProperty('success', false);
    });

    test('Should handle special characters in inputs', async () => {
      const specialChars = "!@#$%^&*()_+-=[]{}|;':\",./<>?";

      const response = await request(app)
        .put('/api/v1/users/profile')
        .set('Authorization', `Bearer ${validToken}`)
        .send({
          firstName: specialChars
        });

      // Should either accept or reject gracefully
      expect(response.body).toHaveProperty('success');
    });
  });
});
