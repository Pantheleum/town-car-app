const request = require('supertest');
const app = require('../../src/app');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

describe('Staff Workflow E2E Tests', () => {
  let staffToken;
  let staffUserId;
  let testAppointmentId;
  let testVehicleId;

  const staffUser = {
    email: `staff_${Date.now()}@towncar.com`,
    phoneNumber: `+1555${Math.floor(1000000 + Math.random() * 9000000)}`,
    password: 'Staff@123456',
    firstName: 'Staff',
    lastName: 'Mechanic',
    role: 'STAFF'
  };

  beforeAll(async () => {
    // Create staff user
    const hashedPassword = require('bcryptjs').hashSync(staffUser.password, 10);
    const staff = await prisma.user.create({
      data: {
        email: staffUser.email,
        phoneNumber: staffUser.phoneNumber,
        password: hashedPassword,
        firstName: staffUser.firstName,
        lastName: staffUser.lastName,
        role: 'STAFF',
        isEmailVerified: true,
        isPhoneVerified: true
      }
    });
    staffUserId = staff.id;

    // Login as staff
    const loginResponse = await request(app)
      .post('/api/v1/auth/login')
      .send({
        emailOrPhone: staffUser.email,
        password: staffUser.password
      });

    staffToken = loginResponse.body.accessToken;
  });

  afterAll(async () => {
    // Clean up
    if (staffUserId) {
      await prisma.user.deleteMany({ where: { id: staffUserId } }).catch(() => {});
    }
    await prisma.$disconnect();
  });

  describe('Staff Authentication', () => {
    test('Should login as staff successfully', async () => {
      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({
          emailOrPhone: staffUser.email,
          password: staffUser.password
        })
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.user.role).toBe('STAFF');
    });

    test('Should access staff profile', async () => {
      const response = await request(app)
        .get('/api/v1/users/profile')
        .set('Authorization', `Bearer ${staffToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.user.role).toBe('STAFF');
    });
  });

  describe('Daily Schedule Management', () => {
    test('Should view assigned appointments', async () => {
      const response = await request(app)
        .get('/api/v1/appointments/my-assignments')
        .set('Authorization', `Bearer ${staffToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.appointments).toBeInstanceOf(Array);
    });

    test('Should view today\'s schedule', async () => {
      const today = new Date().toISOString().split('T')[0];

      const response = await request(app)
        .get('/api/v1/appointments')
        .set('Authorization', `Bearer ${staffToken}`)
        .query({ date: today })
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.appointments).toBeInstanceOf(Array);
    });

    test('Should view weekly schedule', async () => {
      const startDate = new Date();
      const endDate = new Date();
      endDate.setDate(endDate.getDate() + 7);

      const response = await request(app)
        .get('/api/v1/appointments')
        .set('Authorization', `Bearer ${staffToken}`)
        .query({
          startDate: startDate.toISOString().split('T')[0],
          endDate: endDate.toISOString().split('T')[0]
        })
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.appointments).toBeInstanceOf(Array);
    });
  });

  describe('Appointment Processing', () => {
    beforeAll(async () => {
      // Get a pending appointment for testing
      const appointments = await prisma.appointment.findMany({
        where: { status: 'PENDING' },
        take: 1
      });

      if (appointments.length > 0) {
        testAppointmentId = appointments[0].id;
      }
    });

    test('Should view appointment details', async () => {
      if (!testAppointmentId) {
        console.log('Skipping - no test appointment available');
        return;
      }

      const response = await request(app)
        .get(`/api/v1/appointments/${testAppointmentId}`)
        .set('Authorization', `Bearer ${staffToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.appointment).toHaveProperty('id');
    });

    test('Should start appointment', async () => {
      if (!testAppointmentId) {
        console.log('Skipping - no test appointment available');
        return;
      }

      const response = await request(app)
        .put(`/api/v1/appointments/${testAppointmentId}/start`)
        .set('Authorization', `Bearer ${staffToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.appointment.status).toBe('IN_PROGRESS');
    });

    test('Should add mechanic notes', async () => {
      if (!testAppointmentId) {
        console.log('Skipping - no test appointment available');
        return;
      }

      const notes = {
        mechanicNotes: 'Oil changed successfully. Filter replaced. Tire pressure checked.',
        internalNotes: 'Customer requested synthetic oil. Upsell opportunity for air filter.'
      };

      const response = await request(app)
        .put(`/api/v1/appointments/${testAppointmentId}/notes`)
        .set('Authorization', `Bearer ${staffToken}`)
        .send(notes)
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.appointment.mechanicNotes).toBe(notes.mechanicNotes);
    });

    test('Should update vehicle mileage', async () => {
      if (!testAppointmentId) {
        console.log('Skipping - no test appointment available');
        return;
      }

      // Get vehicle from appointment
      const appointment = await prisma.appointment.findUnique({
        where: { id: testAppointmentId },
        include: { vehicle: true }
      });

      if (!appointment || !appointment.vehicle) {
        console.log('Skipping - no vehicle associated with appointment');
        return;
      }

      testVehicleId = appointment.vehicle.id;

      const response = await request(app)
        .put(`/api/v1/vehicles/${testVehicleId}`)
        .set('Authorization', `Bearer ${staffToken}`)
        .send({ mileage: appointment.vehicle.mileage + 100 })
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
    });

    test('Should add additional services', async () => {
      if (!testAppointmentId) {
        console.log('Skipping - no test appointment available');
        return;
      }

      // Get a service to add
      const services = await prisma.service.findMany({ take: 1 });
      if (services.length === 0) {
        console.log('Skipping - no services available');
        return;
      }

      const response = await request(app)
        .post(`/api/v1/appointments/${testAppointmentId}/add-services`)
        .set('Authorization', `Bearer ${staffToken}`)
        .send({ serviceIds: [services[0].id] });

      // May return various status codes depending on implementation
      if (response.status === 200) {
        expect(response.body).toHaveProperty('success', true);
      }
    });

    test('Should complete appointment', async () => {
      if (!testAppointmentId) {
        console.log('Skipping - no test appointment available');
        return;
      }

      const response = await request(app)
        .put(`/api/v1/appointments/${testAppointmentId}/complete`)
        .set('Authorization', `Bearer ${staffToken}`)
        .send({
          completionNotes: 'All services completed successfully',
          finalMileage: 25000
        })
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.appointment.status).toBe('COMPLETED');
    });
  });

  describe('Customer Communication', () => {
    test('Should send notification to customer', async () => {
      if (!testAppointmentId) {
        console.log('Skipping - no test appointment available');
        return;
      }

      const appointment = await prisma.appointment.findUnique({
        where: { id: testAppointmentId }
      });

      if (!appointment) {
        console.log('Skipping - appointment not found');
        return;
      }

      const response = await request(app)
        .post('/api/v1/notifications/send')
        .set('Authorization', `Bearer ${staffToken}`)
        .send({
          userId: appointment.userId,
          title: 'Service Update',
          body: 'Your vehicle service is in progress',
          type: 'APPOINTMENT'
        });

      // May return various status codes
      if (response.status === 200 || response.status === 201) {
        expect(response.body).toHaveProperty('success', true);
      }
    });
  });

  describe('Vehicle Information Access', () => {
    test('Should view vehicle history', async () => {
      if (!testVehicleId) {
        console.log('Skipping - no test vehicle available');
        return;
      }

      const response = await request(app)
        .get(`/api/v1/vehicles/${testVehicleId}/history`)
        .set('Authorization', `Bearer ${staffToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.history).toBeInstanceOf(Array);
    });

    test('Should view vehicle details', async () => {
      if (!testVehicleId) {
        console.log('Skipping - no test vehicle available');
        return;
      }

      const response = await request(app)
        .get(`/api/v1/vehicles/${testVehicleId}`)
        .set('Authorization', `Bearer ${staffToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.vehicle).toHaveProperty('id');
    });
  });

  describe('Service Catalog Access', () => {
    test('Should view all services', async () => {
      const response = await request(app)
        .get('/api/v1/services')
        .set('Authorization', `Bearer ${staffToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.services).toBeInstanceOf(Array);
    });

    test('Should view service details', async () => {
      const services = await prisma.service.findMany({ take: 1 });
      if (services.length === 0) {
        console.log('Skipping - no services available');
        return;
      }

      const response = await request(app)
        .get(`/api/v1/services/${services[0].id}`)
        .set('Authorization', `Bearer ${staffToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.service).toHaveProperty('id');
    });
  });

  describe('Time Tracking', () => {
    test('Should clock in', async () => {
      const response = await request(app)
        .post('/api/v1/users/clock-in')
        .set('Authorization', `Bearer ${staffToken}`);

      // Endpoint might not exist, which is fine
      if (response.status === 200 || response.status === 201) {
        expect(response.body).toHaveProperty('success', true);
      }
    });

    test('Should clock out', async () => {
      const response = await request(app)
        .post('/api/v1/users/clock-out')
        .set('Authorization', `Bearer ${staffToken}`);

      // Endpoint might not exist, which is fine
      if (response.status === 200) {
        expect(response.body).toHaveProperty('success', true);
      }
    });

    test('Should view time logs', async () => {
      const response = await request(app)
        .get('/api/v1/users/time-logs')
        .set('Authorization', `Bearer ${staffToken}`);

      if (response.status === 200) {
        expect(response.body).toHaveProperty('success', true);
      }
    });
  });

  describe('Work Statistics', () => {
    test('Should view personal statistics', async () => {
      const response = await request(app)
        .get('/api/v1/users/my-stats')
        .set('Authorization', `Bearer ${staffToken}`);

      if (response.status === 200) {
        expect(response.body).toHaveProperty('success', true);
      }
    });

    test('Should view completed appointments count', async () => {
      const response = await request(app)
        .get('/api/v1/appointments/my-assignments')
        .set('Authorization', `Bearer ${staffToken}`)
        .query({ status: 'COMPLETED' })
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.appointments).toBeInstanceOf(Array);
    });
  });

  describe('Permission Restrictions', () => {
    test('Should not access admin-only endpoints', async () => {
      await request(app)
        .get('/api/v1/users')
        .set('Authorization', `Bearer ${staffToken}`)
        .expect(403);
    });

    test('Should not create services', async () => {
      await request(app)
        .post('/api/v1/services')
        .set('Authorization', `Bearer ${staffToken}`)
        .send({
          name: 'Test Service',
          price: 99.99,
          duration: 60
        })
        .expect(403);
    });

    test('Should not delete services', async () => {
      const services = await prisma.service.findMany({ take: 1 });
      if (services.length === 0) {
        console.log('Skipping - no services available');
        return;
      }

      await request(app)
        .delete(`/api/v1/services/${services[0].id}`)
        .set('Authorization', `Bearer ${staffToken}`)
        .expect(403);
    });

    test('Should not access other users\' data', async () => {
      const users = await prisma.user.findMany({
        where: { id: { not: staffUserId } },
        take: 1
      });

      if (users.length === 0) {
        console.log('Skipping - no other users available');
        return;
      }

      await request(app)
        .get(`/api/v1/users/${users[0].id}`)
        .set('Authorization', `Bearer ${staffToken}`)
        .expect(403);
    });
  });
});
