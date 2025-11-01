const request = require('supertest');
const app = require('../../src/app');
const { setupTestDatabase, teardownTestDatabase, prisma, createTestUser, generateTestToken } = require('../utils/testSetup');
const { createTestVehicle, createTestService, createFutureDate } = require('../utils/testHelpers');

describe('Booking Flow Integration Tests', () => {
  let testUser, testToken, testVehicle, testService;

  beforeAll(async () => {
    await setupTestDatabase();
  });

  afterAll(async () => {
    await teardownTestDatabase();
  });

  beforeEach(async () => {
    await prisma.appointment.deleteMany();
    await prisma.vehicle.deleteMany();
    await prisma.service.deleteMany();
    await prisma.user.deleteMany();

    testUser = await createTestUser();
    testToken = generateTestToken({ userId: testUser.id, role: 'customer' });
    testVehicle = await createTestVehicle(testUser.id);
    testService = await createTestService();
  });

  describe('Complete Booking Flow', () => {
    test('should complete: Browse → Select → Book → Confirm', async () => {
      // Step 1: Browse services
      const servicesResponse = await request(app)
        .get('/api/services')
        .set('Authorization', `Bearer ${testToken}`)
        .expect(200);

      expect(servicesResponse.body).toHaveProperty('services');
      expect(Array.isArray(servicesResponse.body.services)).toBe(true);

      // Step 2: Select service and check availability
      const availabilityResponse = await request(app)
        .post('/api/appointments/check-availability')
        .set('Authorization', `Bearer ${testToken}`)
        .send({
          serviceId: testService.id,
          date: createFutureDate(1).toISOString(),
        })
        .expect(200);

      expect(availabilityResponse.body).toHaveProperty('available');

      // Step 3: Create appointment (book)
      const appointmentData = {
        vehicleId: testVehicle.id,
        serviceId: testService.id,
        scheduledDate: createFutureDate(1).toISOString(),
        notes: 'Regular maintenance',
      };

      const bookingResponse = await request(app)
        .post('/api/appointments')
        .set('Authorization', `Bearer ${testToken}`)
        .send(appointmentData)
        .expect(201);

      expect(bookingResponse.body).toHaveProperty('appointment');
      expect(bookingResponse.body.appointment.status).toBe('pending');

      const appointmentId = bookingResponse.body.appointment.id;

      // Step 4: Confirm appointment
      const confirmResponse = await request(app)
        .patch(`/api/appointments/${appointmentId}`)
        .set('Authorization', `Bearer ${testToken}`)
        .send({ status: 'confirmed' })
        .expect(200);

      expect(confirmResponse.body.appointment.status).toBe('confirmed');
    });

    test('should handle booking with multiple vehicles', async () => {
      // Create second vehicle
      const vehicle2 = await createTestVehicle(testUser.id);

      // Book for first vehicle
      const appointment1 = await request(app)
        .post('/api/appointments')
        .set('Authorization', `Bearer ${testToken}`)
        .send({
          vehicleId: testVehicle.id,
          serviceId: testService.id,
          scheduledDate: createFutureDate(1).toISOString(),
        })
        .expect(201);

      // Book for second vehicle
      const appointment2 = await request(app)
        .post('/api/appointments')
        .set('Authorization', `Bearer ${testToken}`)
        .send({
          vehicleId: vehicle2.id,
          serviceId: testService.id,
          scheduledDate: createFutureDate(2).toISOString(),
        })
        .expect(201);

      expect(appointment1.body.appointment.vehicleId).toBe(testVehicle.id);
      expect(appointment2.body.appointment.vehicleId).toBe(vehicle2.id);
    });
  });

  describe('Availability Checking', () => {
    test('should check availability before booking', async () => {
      const date = createFutureDate(1);

      const response = await request(app)
        .post('/api/appointments/check-availability')
        .set('Authorization', `Bearer ${testToken}`)
        .send({
          serviceId: testService.id,
          date: date.toISOString(),
        })
        .expect(200);

      expect(response.body).toHaveProperty('available');
      expect(response.body).toHaveProperty('slots');
    });

    test('should detect scheduling conflicts', async () => {
      const scheduledDate = createFutureDate(1, 10);

      // Create first appointment
      await request(app)
        .post('/api/appointments')
        .set('Authorization', `Bearer ${testToken}`)
        .send({
          vehicleId: testVehicle.id,
          serviceId: testService.id,
          scheduledDate: scheduledDate.toISOString(),
        })
        .expect(201);

      // Try to book conflicting appointment
      const conflictResponse = await request(app)
        .post('/api/appointments')
        .set('Authorization', `Bearer ${testToken}`)
        .send({
          vehicleId: testVehicle.id,
          serviceId: testService.id,
          scheduledDate: scheduledDate.toISOString(),
        });

      // Should either reject or handle conflict
      expect([400, 409]).toContain(conflictResponse.status);
    });
  });

  describe('Booking Modifications', () => {
    test('should reschedule appointment', async () => {
      // Create appointment
      const createResponse = await request(app)
        .post('/api/appointments')
        .set('Authorization', `Bearer ${testToken}`)
        .send({
          vehicleId: testVehicle.id,
          serviceId: testService.id,
          scheduledDate: createFutureDate(1).toISOString(),
        })
        .expect(201);

      const appointmentId = createResponse.body.appointment.id;
      const newDate = createFutureDate(3);

      // Reschedule
      const rescheduleResponse = await request(app)
        .patch(`/api/appointments/${appointmentId}`)
        .set('Authorization', `Bearer ${testToken}`)
        .send({
          scheduledDate: newDate.toISOString(),
        })
        .expect(200);

      expect(new Date(rescheduleResponse.body.appointment.scheduledDate).getTime())
        .toBe(newDate.getTime());
    });

    test('should cancel appointment', async () => {
      // Create appointment
      const createResponse = await request(app)
        .post('/api/appointments')
        .set('Authorization', `Bearer ${testToken}`)
        .send({
          vehicleId: testVehicle.id,
          serviceId: testService.id,
          scheduledDate: createFutureDate(1).toISOString(),
        })
        .expect(201);

      const appointmentId = createResponse.body.appointment.id;

      // Cancel
      const cancelResponse = await request(app)
        .patch(`/api/appointments/${appointmentId}`)
        .set('Authorization', `Bearer ${testToken}`)
        .send({ status: 'cancelled' })
        .expect(200);

      expect(cancelResponse.body.appointment.status).toBe('cancelled');
    });
  });

  describe('Booking Validations', () => {
    test('should reject booking with invalid vehicle', async () => {
      await request(app)
        .post('/api/appointments')
        .set('Authorization', `Bearer ${testToken}`)
        .send({
          vehicleId: 'invalid-vehicle-id',
          serviceId: testService.id,
          scheduledDate: createFutureDate(1).toISOString(),
        })
        .expect(400);
    });

    test('should reject booking with invalid service', async () => {
      await request(app)
        .post('/api/appointments')
        .set('Authorization', `Bearer ${testToken}`)
        .send({
          vehicleId: testVehicle.id,
          serviceId: 'invalid-service-id',
          scheduledDate: createFutureDate(1).toISOString(),
        })
        .expect(400);
    });

    test('should reject booking with past date', async () => {
      const pastDate = new Date();
      pastDate.setDate(pastDate.getDate() - 1);

      await request(app)
        .post('/api/appointments')
        .set('Authorization', `Bearer ${testToken}`)
        .send({
          vehicleId: testVehicle.id,
          serviceId: testService.id,
          scheduledDate: pastDate.toISOString(),
        })
        .expect(400);
    });

    test('should reject booking without authentication', async () => {
      await request(app)
        .post('/api/appointments')
        .send({
          vehicleId: testVehicle.id,
          serviceId: testService.id,
          scheduledDate: createFutureDate(1).toISOString(),
        })
        .expect(401);
    });
  });

  describe('View Appointments', () => {
    test('should retrieve user appointments', async () => {
      // Create multiple appointments
      await request(app)
        .post('/api/appointments')
        .set('Authorization', `Bearer ${testToken}`)
        .send({
          vehicleId: testVehicle.id,
          serviceId: testService.id,
          scheduledDate: createFutureDate(1).toISOString(),
        })
        .expect(201);

      await request(app)
        .post('/api/appointments')
        .set('Authorization', `Bearer ${testToken}`)
        .send({
          vehicleId: testVehicle.id,
          serviceId: testService.id,
          scheduledDate: createFutureDate(2).toISOString(),
        })
        .expect(201);

      // Get appointments
      const response = await request(app)
        .get('/api/appointments')
        .set('Authorization', `Bearer ${testToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('appointments');
      expect(response.body.appointments.length).toBeGreaterThanOrEqual(2);
    });

    test('should filter appointments by status', async () => {
      const appointment = await request(app)
        .post('/api/appointments')
        .set('Authorization', `Bearer ${testToken}`)
        .send({
          vehicleId: testVehicle.id,
          serviceId: testService.id,
          scheduledDate: createFutureDate(1).toISOString(),
        })
        .expect(201);

      // Confirm appointment
      await request(app)
        .patch(`/api/appointments/${appointment.body.appointment.id}`)
        .set('Authorization', `Bearer ${testToken}`)
        .send({ status: 'confirmed' })
        .expect(200);

      // Filter by status
      const response = await request(app)
        .get('/api/appointments?status=confirmed')
        .set('Authorization', `Bearer ${testToken}`)
        .expect(200);

      expect(response.body.appointments).toHaveLength(1);
      expect(response.body.appointments[0].status).toBe('confirmed');
    });
  });
});
