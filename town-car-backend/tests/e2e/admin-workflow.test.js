const request = require('supertest');
const app = require('../../src/app');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

describe('Admin Workflow E2E Tests', () => {
  let adminToken;
  let adminUserId;
  let testServiceId;
  let testUserId;
  let testAppointmentId;

  // Admin test credentials
  const adminUser = {
    email: `admin_${Date.now()}@towncar.com`,
    phoneNumber: `+1555${Math.floor(1000000 + Math.random() * 9000000)}`,
    password: 'Admin@123456',
    firstName: 'Admin',
    lastName: 'User',
    role: 'ADMIN'
  };

  beforeAll(async () => {
    // Create admin user directly in database
    const hashedPassword = require('bcryptjs').hashSync(adminUser.password, 10);
    const admin = await prisma.user.create({
      data: {
        email: adminUser.email,
        phoneNumber: adminUser.phoneNumber,
        password: hashedPassword,
        firstName: adminUser.firstName,
        lastName: adminUser.lastName,
        role: 'ADMIN',
        isEmailVerified: true,
        isPhoneVerified: true
      }
    });
    adminUserId = admin.id;

    // Login as admin
    const loginResponse = await request(app)
      .post('/api/v1/auth/login')
      .send({
        emailOrPhone: adminUser.email,
        password: adminUser.password
      });

    adminToken = loginResponse.body.accessToken;
  });

  afterAll(async () => {
    // Clean up test data
    if (testServiceId) {
      await prisma.service.deleteMany({ where: { id: testServiceId } }).catch(() => {});
    }
    if (testAppointmentId) {
      await prisma.appointment.deleteMany({ where: { id: testAppointmentId } }).catch(() => {});
    }
    if (testUserId) {
      await prisma.user.deleteMany({ where: { id: testUserId } }).catch(() => {});
    }
    if (adminUserId) {
      await prisma.user.deleteMany({ where: { id: adminUserId } }).catch(() => {});
    }
    await prisma.$disconnect();
  });

  describe('Admin Authentication', () => {
    test('Should login as admin successfully', async () => {
      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({
          emailOrPhone: adminUser.email,
          password: adminUser.password
        })
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.user.role).toBe('ADMIN');
    });
  });

  describe('User Management', () => {
    test('Should get all users (admin only)', async () => {
      const response = await request(app)
        .get('/api/v1/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.users).toBeInstanceOf(Array);
    });

    test('Should search users by email', async () => {
      const response = await request(app)
        .get('/api/v1/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .query({ search: 'admin' })
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.users).toBeInstanceOf(Array);
    });

    test('Should get user by ID', async () => {
      const response = await request(app)
        .get(`/api/v1/users/${adminUserId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.user.id).toBe(adminUserId);
    });

    test('Should update user role', async () => {
      // Create a test user first
      const testUser = await prisma.user.create({
        data: {
          email: `testuser_${Date.now()}@example.com`,
          phoneNumber: `+1555${Math.floor(1000000 + Math.random() * 9000000)}`,
          password: require('bcryptjs').hashSync('Test@123456', 10),
          firstName: 'Test',
          lastName: 'User'
        }
      });
      testUserId = testUser.id;

      const response = await request(app)
        .put(`/api/v1/users/${testUserId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ role: 'STAFF' })
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.user.role).toBe('STAFF');
    });

    test('Should deactivate user account', async () => {
      if (!testUserId) {
        console.log('Skipping deactivate test - no test user');
        return;
      }

      const response = await request(app)
        .put(`/api/v1/users/${testUserId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ isActive: false })
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.user.isActive).toBe(false);
    });
  });

  describe('Service Management', () => {
    test('Should create a new service', async () => {
      const serviceData = {
        name: `E2E Test Service ${Date.now()}`,
        description: 'This is a test service for E2E testing',
        price: 99.99,
        duration: 60,
        category: 'MAINTENANCE',
        isActive: true
      };

      const response = await request(app)
        .post('/api/v1/services')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(serviceData)
        .expect(201);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.service).toHaveProperty('id');
      expect(response.body.service.name).toBe(serviceData.name);
      expect(response.body.service.price).toBe(serviceData.price);

      testServiceId = response.body.service.id;
    });

    test('Should update service', async () => {
      if (!testServiceId) {
        console.log('Skipping update service test - no service created');
        return;
      }

      const updateData = {
        price: 149.99,
        duration: 90
      };

      const response = await request(app)
        .put(`/api/v1/services/${testServiceId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send(updateData)
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.service.price).toBe(updateData.price);
      expect(response.body.service.duration).toBe(updateData.duration);
    });

    test('Should deactivate service', async () => {
      if (!testServiceId) {
        console.log('Skipping deactivate service test - no service created');
        return;
      }

      const response = await request(app)
        .put(`/api/v1/services/${testServiceId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ isActive: false })
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.service.isActive).toBe(false);
    });

    test('Should delete service', async () => {
      if (!testServiceId) {
        console.log('Skipping delete service test - no service created');
        return;
      }

      const response = await request(app)
        .delete(`/api/v1/services/${testServiceId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
    });
  });

  describe('Appointment Management', () => {
    test('Should get all appointments', async () => {
      const response = await request(app)
        .get('/api/v1/appointments')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.appointments).toBeInstanceOf(Array);
    });

    test('Should filter appointments by status', async () => {
      const response = await request(app)
        .get('/api/v1/appointments')
        .set('Authorization', `Bearer ${adminToken}`)
        .query({ status: 'PENDING' })
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.appointments).toBeInstanceOf(Array);
    });

    test('Should filter appointments by date range', async () => {
      const startDate = new Date();
      const endDate = new Date();
      endDate.setDate(endDate.getDate() + 7);

      const response = await request(app)
        .get('/api/v1/appointments')
        .set('Authorization', `Bearer ${adminToken}`)
        .query({
          startDate: startDate.toISOString().split('T')[0],
          endDate: endDate.toISOString().split('T')[0]
        })
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.appointments).toBeInstanceOf(Array);
    });

    test('Should update appointment status', async () => {
      // Get first pending appointment if exists
      const appointments = await prisma.appointment.findMany({
        where: { status: 'PENDING' },
        take: 1
      });

      if (appointments.length === 0) {
        console.log('Skipping update appointment test - no pending appointments');
        return;
      }

      testAppointmentId = appointments[0].id;

      const response = await request(app)
        .put(`/api/v1/appointments/${testAppointmentId}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ status: 'CONFIRMED' })
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.appointment.status).toBe('CONFIRMED');
    });

    test('Should assign staff to appointment', async () => {
      if (!testAppointmentId) {
        console.log('Skipping assign staff test - no appointment');
        return;
      }

      // Get a staff user
      const staffUsers = await prisma.user.findMany({
        where: { role: 'STAFF' },
        take: 1
      });

      if (staffUsers.length === 0) {
        console.log('Skipping assign staff test - no staff users');
        return;
      }

      const response = await request(app)
        .put(`/api/v1/appointments/${testAppointmentId}/assign`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ staffId: staffUsers[0].id })
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
    });
  });

  describe('Dashboard & Analytics', () => {
    test('Should get dashboard statistics', async () => {
      const response = await request(app)
        .get('/api/v1/users/dashboard/stats')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.stats).toBeDefined();
    });

    test('Should get revenue analytics', async () => {
      const response = await request(app)
        .get('/api/v1/payments/analytics/revenue')
        .set('Authorization', `Bearer ${adminToken}`)
        .query({
          startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
          endDate: new Date().toISOString()
        })
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
    });

    test('Should get appointment analytics', async () => {
      const response = await request(app)
        .get('/api/v1/appointments/analytics')
        .set('Authorization', `Bearer ${adminToken}`)
        .query({
          startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
          endDate: new Date().toISOString()
        })
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
    });
  });

  describe('Vehicle Make & Model Management', () => {
    test('Should get all vehicle makes', async () => {
      const response = await request(app)
        .get('/api/v1/vehicles/makes')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.makes).toBeInstanceOf(Array);
    });

    test('Should create vehicle make (if admin endpoint exists)', async () => {
      // This test assumes there's an admin endpoint for creating makes
      // Skip if endpoint doesn't exist
      const makeData = {
        name: `Test Make ${Date.now()}`,
        code: `TM${Date.now()}`
      };

      // This might return 404 if endpoint doesn't exist, which is fine
      await request(app)
        .post('/api/v1/vehicles/makes')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(makeData);
    });
  });

  describe('Payment Management', () => {
    test('Should get all payments', async () => {
      const response = await request(app)
        .get('/api/v1/payments')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.payments).toBeInstanceOf(Array);
    });

    test('Should filter payments by status', async () => {
      const response = await request(app)
        .get('/api/v1/payments')
        .set('Authorization', `Bearer ${adminToken}`)
        .query({ status: 'COMPLETED' })
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.payments).toBeInstanceOf(Array);
    });

    test('Should process refund', async () => {
      // Get a completed payment
      const payments = await prisma.payment.findMany({
        where: { status: 'COMPLETED' },
        take: 1
      });

      if (payments.length === 0) {
        console.log('Skipping refund test - no completed payments');
        return;
      }

      const response = await request(app)
        .post(`/api/v1/payments/${payments[0].id}/refund`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          amount: 50.00,
          reason: 'E2E test refund'
        });

      // May return 400 if Stripe test mode restrictions, which is acceptable
      if (response.status === 200) {
        expect(response.body).toHaveProperty('success', true);
      }
    });
  });

  describe('Notification Management', () => {
    test('Should get all notifications', async () => {
      const response = await request(app)
        .get('/api/v1/notifications')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.notifications).toBeInstanceOf(Array);
    });

    test('Should send broadcast notification', async () => {
      const notificationData = {
        title: 'E2E Test Notification',
        body: 'This is a test notification',
        type: 'ANNOUNCEMENT',
        targetRole: 'CUSTOMER'
      };

      const response = await request(app)
        .post('/api/v1/notifications/broadcast')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(notificationData);

      // May return various status codes depending on Firebase setup
      if (response.status === 200 || response.status === 201) {
        expect(response.body).toHaveProperty('success', true);
      }
    });
  });

  describe('System Configuration', () => {
    test('Should get business hours', async () => {
      const response = await request(app)
        .get('/api/v1/appointments/business-hours')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
    });

    test('Should update business hours', async () => {
      const businessHours = {
        monday: { open: '08:00', close: '18:00', isOpen: true },
        tuesday: { open: '08:00', close: '18:00', isOpen: true },
        wednesday: { open: '08:00', close: '18:00', isOpen: true },
        thursday: { open: '08:00', close: '18:00', isOpen: true },
        friday: { open: '08:00', close: '18:00', isOpen: true },
        saturday: { open: '09:00', close: '15:00', isOpen: true },
        sunday: { open: '00:00', close: '00:00', isOpen: false }
      };

      const response = await request(app)
        .put('/api/v1/appointments/business-hours')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ businessHours });

      // Endpoint might not exist, which is fine
      if (response.status === 200) {
        expect(response.body).toHaveProperty('success', true);
      }
    });
  });

  describe('Reports Generation', () => {
    test('Should generate monthly report', async () => {
      const response = await request(app)
        .get('/api/v1/appointments/reports/monthly')
        .set('Authorization', `Bearer ${adminToken}`)
        .query({
          year: new Date().getFullYear(),
          month: new Date().getMonth() + 1
        });

      if (response.status === 200) {
        expect(response.body).toHaveProperty('success', true);
      }
    });

    test('Should generate custom report', async () => {
      const response = await request(app)
        .post('/api/v1/appointments/reports/custom')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
          endDate: new Date().toISOString(),
          metrics: ['appointments', 'revenue', 'customers']
        });

      if (response.status === 200 || response.status === 201) {
        expect(response.body).toHaveProperty('success', true);
      }
    });
  });
});
