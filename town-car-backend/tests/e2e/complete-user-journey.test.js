const request = require('supertest');
const app = require('../../src/app');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

describe('Complete User Journey E2E Tests', () => {
  let authToken;
  let refreshToken;
  let userId;
  let vehicleId;
  let appointmentId;
  let paymentIntentId;
  let serviceId;
  let makeId;
  let modelId;

  // Test user data
  const testUser = {
    email: `testuser_${Date.now()}@example.com`,
    phoneNumber: `+1555${Math.floor(1000000 + Math.random() * 9000000)}`,
    password: 'Test@123456',
    firstName: 'John',
    lastName: 'Doe'
  };

  // Clean up test data before all tests
  beforeAll(async () => {
    // Get a service, make, and model for testing
    const services = await prisma.service.findMany({ take: 1 });
    if (services.length > 0) {
      serviceId = services[0].id;
    }

    const makes = await prisma.vehicleMake.findMany({ take: 1 });
    if (makes.length > 0) {
      makeId = makes[0].id;
      const models = await prisma.vehicleModel.findMany({
        where: { makeId },
        take: 1
      });
      if (models.length > 0) {
        modelId = models[0].id;
      }
    }
  });

  // Clean up after all tests
  afterAll(async () => {
    // Clean up test data in reverse order of creation
    if (appointmentId) {
      await prisma.appointment.deleteMany({
        where: { id: appointmentId }
      }).catch(() => {});
    }
    if (vehicleId) {
      await prisma.vehicle.deleteMany({
        where: { id: vehicleId }
      }).catch(() => {});
    }
    if (userId) {
      await prisma.user.deleteMany({
        where: { id: userId }
      }).catch(() => {});
    }
    await prisma.$disconnect();
  });

  describe('Step 1: User Registration', () => {
    test('Should register a new user successfully', async () => {
      const response = await request(app)
        .post('/api/v1/auth/register')
        .send(testUser)
        .expect('Content-Type', /json/)
        .expect(201);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('accessToken');
      expect(response.body).toHaveProperty('refreshToken');
      expect(response.body.user).toHaveProperty('id');
      expect(response.body.user).toHaveProperty('email', testUser.email);
      expect(response.body.user).toHaveProperty('firstName', testUser.firstName);
      expect(response.body.user).toHaveProperty('lastName', testUser.lastName);
      expect(response.body.user).not.toHaveProperty('password');

      // Store tokens and user ID for subsequent tests
      authToken = response.body.accessToken;
      refreshToken = response.body.refreshToken;
      userId = response.body.user.id;
    });

    test('Should not allow duplicate email registration', async () => {
      const response = await request(app)
        .post('/api/v1/auth/register')
        .send(testUser)
        .expect('Content-Type', /json/)
        .expect(400);

      expect(response.body).toHaveProperty('success', false);
      expect(response.body.message).toMatch(/already exists/i);
    });
  });

  describe('Step 2: User Login', () => {
    test('Should login with valid credentials', async () => {
      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({
          emailOrPhone: testUser.email,
          password: testUser.password
        })
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('accessToken');
      expect(response.body.user.email).toBe(testUser.email);
    });

    test('Should reject login with invalid credentials', async () => {
      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({
          emailOrPhone: testUser.email,
          password: 'WrongPassword123!'
        })
        .expect('Content-Type', /json/)
        .expect(401);

      expect(response.body).toHaveProperty('success', false);
    });
  });

  describe('Step 3: Vehicle Management', () => {
    test('Should add a vehicle successfully', async () => {
      if (!makeId || !modelId) {
        console.log('Skipping vehicle test - no make/model in database');
        return;
      }

      const vehicleData = {
        makeId,
        modelId,
        licensePlate: `TEST${Math.floor(Math.random() * 1000)}`,
        vin: '1HGBH41JXMN109186',
        year: 2020,
        color: 'Blue',
        mileage: 15000
      };

      const response = await request(app)
        .post('/api/v1/vehicles')
        .set('Authorization', `Bearer ${authToken}`)
        .send(vehicleData)
        .expect('Content-Type', /json/)
        .expect(201);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.vehicle).toHaveProperty('id');
      expect(response.body.vehicle.licensePlate).toBe(vehicleData.licensePlate);

      vehicleId = response.body.vehicle.id;
    });

    test('Should get user vehicles', async () => {
      const response = await request(app)
        .get('/api/v1/vehicles/my-vehicles')
        .set('Authorization', `Bearer ${authToken}`)
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.vehicles).toBeInstanceOf(Array);
      if (vehicleId) {
        expect(response.body.vehicles.length).toBeGreaterThan(0);
      }
    });

    test('Should update vehicle information', async () => {
      if (!vehicleId) {
        console.log('Skipping vehicle update test - no vehicle created');
        return;
      }

      const updateData = {
        mileage: 16000,
        color: 'Red'
      };

      const response = await request(app)
        .put(`/api/v1/vehicles/${vehicleId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(updateData)
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.vehicle.mileage).toBe(updateData.mileage);
      expect(response.body.vehicle.color).toBe(updateData.color);
    });
  });

  describe('Step 4: Browse Services', () => {
    test('Should get all available services', async () => {
      const response = await request(app)
        .get('/api/v1/services')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.services).toBeInstanceOf(Array);

      if (response.body.services.length > 0) {
        const service = response.body.services[0];
        expect(service).toHaveProperty('id');
        expect(service).toHaveProperty('name');
        expect(service).toHaveProperty('price');
        expect(service).toHaveProperty('duration');
      }
    });

    test('Should get service by ID', async () => {
      if (!serviceId) {
        console.log('Skipping service by ID test - no service in database');
        return;
      }

      const response = await request(app)
        .get(`/api/v1/services/${serviceId}`)
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.service).toHaveProperty('id', serviceId);
    });
  });

  describe('Step 5: Check Availability', () => {
    test('Should get available time slots', async () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const dateStr = tomorrow.toISOString().split('T')[0];

      const response = await request(app)
        .get('/api/v1/appointments/available-slots')
        .set('Authorization', `Bearer ${authToken}`)
        .query({
          date: dateStr,
          duration: 60
        })
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.slots).toBeInstanceOf(Array);
    });
  });

  describe('Step 6: Create Appointment', () => {
    test('Should create an appointment successfully', async () => {
      if (!vehicleId || !serviceId) {
        console.log('Skipping appointment creation - missing vehicle or service');
        return;
      }

      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(10, 0, 0, 0);

      const appointmentData = {
        vehicleId,
        serviceIds: [serviceId],
        scheduledAt: tomorrow.toISOString(),
        notes: 'E2E Test appointment'
      };

      const response = await request(app)
        .post('/api/v1/appointments')
        .set('Authorization', `Bearer ${authToken}`)
        .send(appointmentData)
        .expect('Content-Type', /json/)
        .expect(201);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.appointment).toHaveProperty('id');
      expect(response.body.appointment).toHaveProperty('appointmentNumber');
      expect(response.body.appointment.status).toBe('PENDING');

      appointmentId = response.body.appointment.id;
    });

    test('Should get user appointments', async () => {
      const response = await request(app)
        .get('/api/v1/appointments/my-appointments')
        .set('Authorization', `Bearer ${authToken}`)
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.appointments).toBeInstanceOf(Array);

      if (appointmentId) {
        expect(response.body.appointments.length).toBeGreaterThan(0);
        const appointment = response.body.appointments.find(a => a.id === appointmentId);
        expect(appointment).toBeDefined();
      }
    });

    test('Should get appointment by ID', async () => {
      if (!appointmentId) {
        console.log('Skipping get appointment test - no appointment created');
        return;
      }

      const response = await request(app)
        .get(`/api/v1/appointments/${appointmentId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.appointment.id).toBe(appointmentId);
    });
  });

  describe('Step 7: Payment Flow', () => {
    test('Should create payment intent', async () => {
      if (!appointmentId) {
        console.log('Skipping payment intent test - no appointment created');
        return;
      }

      const response = await request(app)
        .post('/api/v1/payments/create-intent')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ appointmentId })
        .expect('Content-Type', /json/)
        .expect(201);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.paymentIntent).toHaveProperty('clientSecret');
      expect(response.body.paymentIntent).toHaveProperty('amount');

      paymentIntentId = response.body.paymentIntent.id;
    });

    test('Should get payment history', async () => {
      const response = await request(app)
        .get('/api/v1/payments/my-payments')
        .set('Authorization', `Bearer ${authToken}`)
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.payments).toBeInstanceOf(Array);
    });
  });

  describe('Step 8: User Profile Management', () => {
    test('Should get user profile', async () => {
      const response = await request(app)
        .get('/api/v1/users/profile')
        .set('Authorization', `Bearer ${authToken}`)
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.user.email).toBe(testUser.email);
    });

    test('Should update user profile', async () => {
      const updateData = {
        firstName: 'Jane',
        phoneNumber: `+1555${Math.floor(1000000 + Math.random() * 9000000)}`
      };

      const response = await request(app)
        .put('/api/v1/users/profile')
        .set('Authorization', `Bearer ${authToken}`)
        .send(updateData)
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.user.firstName).toBe(updateData.firstName);
    });
  });

  describe('Step 9: Appointment Management', () => {
    test('Should reschedule appointment', async () => {
      if (!appointmentId) {
        console.log('Skipping reschedule test - no appointment created');
        return;
      }

      const newDate = new Date();
      newDate.setDate(newDate.getDate() + 2);
      newDate.setHours(14, 0, 0, 0);

      const response = await request(app)
        .put(`/api/v1/appointments/${appointmentId}/reschedule`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ scheduledAt: newDate.toISOString() })
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.appointment.id).toBe(appointmentId);
    });

    test('Should cancel appointment', async () => {
      if (!appointmentId) {
        console.log('Skipping cancel test - no appointment created');
        return;
      }

      const response = await request(app)
        .put(`/api/v1/appointments/${appointmentId}/cancel`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ reason: 'E2E testing cancellation' })
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.appointment.status).toBe('CANCELLED');
    });
  });

  describe('Step 10: Token Refresh', () => {
    test('Should refresh access token', async () => {
      const response = await request(app)
        .post('/api/v1/auth/refresh-token')
        .send({ refreshToken })
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('accessToken');
    });
  });

  describe('Step 11: Logout', () => {
    test('Should logout successfully', async () => {
      const response = await request(app)
        .post('/api/v1/auth/logout')
        .set('Authorization', `Bearer ${authToken}`)
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
    });

    test('Should not access protected routes after logout', async () => {
      await request(app)
        .get('/api/v1/users/profile')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(401);
    });
  });
});
