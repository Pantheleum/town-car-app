const { createTestUser, prisma } = require('../utils/testSetup');
const { createTestVehicle, createTestService, createTestAppointment, createFutureDate, createPastDate } = require('../utils/testHelpers');

describe('Appointment Service Unit Tests', () => {
  let testUser, testVehicle, testService;

  beforeEach(async () => {
    await prisma.appointment.deleteMany();
    await prisma.vehicle.deleteMany();
    await prisma.service.deleteMany();
    await prisma.user.deleteMany();

    testUser = await createTestUser();
    testVehicle = await createTestVehicle(testUser.id);
    testService = await createTestService();
  });

  describe('Create Appointment', () => {
    test('should successfully create an appointment', async () => {
      const appointment = await createTestAppointment({
        userId: testUser.id,
        vehicleId: testVehicle.id,
        serviceId: testService.id,
        scheduledDate: createFutureDate(1),
      });

      expect(appointment).toHaveProperty('id');
      expect(appointment.userId).toBe(testUser.id);
      expect(appointment.vehicleId).toBe(testVehicle.id);
      expect(appointment.serviceId).toBe(testService.id);
      expect(appointment.status).toBe('pending');
    });

    test('should reject appointment with past date', async () => {
      await expect(
        createTestAppointment({
          userId: testUser.id,
          vehicleId: testVehicle.id,
          serviceId: testService.id,
          scheduledDate: createPastDate(1),
        })
      ).rejects.toThrow();
    });

    test('should set default status to pending', async () => {
      const appointment = await createTestAppointment({
        userId: testUser.id,
        vehicleId: testVehicle.id,
        serviceId: testService.id,
      });

      expect(appointment.status).toBe('pending');
    });
  });

  describe('Get Appointments', () => {
    test('should get appointments by user', async () => {
      await createTestAppointment({
        userId: testUser.id,
        vehicleId: testVehicle.id,
        serviceId: testService.id,
      });
      await createTestAppointment({
        userId: testUser.id,
        vehicleId: testVehicle.id,
        serviceId: testService.id,
      });

      const appointments = await prisma.appointment.findMany({
        where: { userId: testUser.id },
      });

      expect(appointments).toHaveLength(2);
    });

    test('should filter appointments by status', async () => {
      await createTestAppointment({
        userId: testUser.id,
        vehicleId: testVehicle.id,
        serviceId: testService.id,
        status: 'pending',
      });
      await createTestAppointment({
        userId: testUser.id,
        vehicleId: testVehicle.id,
        serviceId: testService.id,
        status: 'confirmed',
      });

      const pending = await prisma.appointment.findMany({
        where: {
          userId: testUser.id,
          status: 'pending',
        },
      });

      expect(pending).toHaveLength(1);
    });

    test('should filter appointments by date range', async () => {
      const today = createFutureDate(0);
      const tomorrow = createFutureDate(1);
      const nextWeek = createFutureDate(7);

      await createTestAppointment({
        userId: testUser.id,
        vehicleId: testVehicle.id,
        serviceId: testService.id,
        scheduledDate: tomorrow,
      });
      await createTestAppointment({
        userId: testUser.id,
        vehicleId: testVehicle.id,
        serviceId: testService.id,
        scheduledDate: nextWeek,
      });

      const appointments = await prisma.appointment.findMany({
        where: {
          userId: testUser.id,
          scheduledDate: {
            gte: today,
            lte: createFutureDate(3),
          },
        },
      });

      expect(appointments).toHaveLength(1);
    });
  });

  describe('Update Appointment', () => {
    test('should update appointment status', async () => {
      const appointment = await createTestAppointment({
        userId: testUser.id,
        vehicleId: testVehicle.id,
        serviceId: testService.id,
      });

      const updated = await prisma.appointment.update({
        where: { id: appointment.id },
        data: { status: 'confirmed' },
      });

      expect(updated.status).toBe('confirmed');
    });

    test('should update appointment date', async () => {
      const appointment = await createTestAppointment({
        userId: testUser.id,
        vehicleId: testVehicle.id,
        serviceId: testService.id,
      });

      const newDate = createFutureDate(2);
      const updated = await prisma.appointment.update({
        where: { id: appointment.id },
        data: { scheduledDate: newDate },
      });

      expect(updated.scheduledDate.getTime()).toBe(newDate.getTime());
    });

    test('should set completion date when completed', async () => {
      const appointment = await createTestAppointment({
        userId: testUser.id,
        vehicleId: testVehicle.id,
        serviceId: testService.id,
      });

      const completedDate = new Date();
      const updated = await prisma.appointment.update({
        where: { id: appointment.id },
        data: {
          status: 'completed',
          completedDate,
        },
      });

      expect(updated.status).toBe('completed');
      expect(updated.completedDate).toEqual(completedDate);
    });
  });

  describe('Cancel Appointment', () => {
    test('should cancel appointment', async () => {
      const appointment = await createTestAppointment({
        userId: testUser.id,
        vehicleId: testVehicle.id,
        serviceId: testService.id,
      });

      const cancelled = await prisma.appointment.update({
        where: { id: appointment.id },
        data: { status: 'cancelled' },
      });

      expect(cancelled.status).toBe('cancelled');
    });
  });

  describe('Check Availability', () => {
    test('should detect scheduling conflict', async () => {
      const scheduledDate = createFutureDate(1, 10);

      await createTestAppointment({
        userId: testUser.id,
        vehicleId: testVehicle.id,
        serviceId: testService.id,
        scheduledDate,
      });

      const conflicts = await prisma.appointment.findMany({
        where: {
          scheduledDate,
          status: {
            not: 'cancelled',
          },
        },
      });

      expect(conflicts).toHaveLength(1);
    });
  });

  describe('Appointment Lifecycle', () => {
    test('should transition through all statuses', async () => {
      let appointment = await createTestAppointment({
        userId: testUser.id,
        vehicleId: testVehicle.id,
        serviceId: testService.id,
      });

      expect(appointment.status).toBe('pending');

      appointment = await prisma.appointment.update({
        where: { id: appointment.id },
        data: { status: 'confirmed' },
      });
      expect(appointment.status).toBe('confirmed');

      appointment = await prisma.appointment.update({
        where: { id: appointment.id },
        data: { status: 'in_progress' },
      });
      expect(appointment.status).toBe('in_progress');

      appointment = await prisma.appointment.update({
        where: { id: appointment.id },
        data: {
          status: 'completed',
          completedDate: new Date(),
        },
      });
      expect(appointment.status).toBe('completed');
    });
  });
});
