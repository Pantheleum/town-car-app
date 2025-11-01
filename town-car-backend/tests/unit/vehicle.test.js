const { createTestUser, prisma } = require('../utils/testSetup');
const { createTestVehicle, generateRandomVIN, generateRandomLicensePlate } = require('../utils/testHelpers');
const { mockVehicles, invalidData } = require('../utils/mockData');

describe('Vehicle Service Unit Tests', () => {
  let testUser;

  beforeEach(async () => {
    await prisma.vehicle.deleteMany();
    await prisma.user.deleteMany();
    testUser = await createTestUser();
  });

  describe('Add Vehicle', () => {
    test('should successfully add a vehicle', async () => {
      const vehicleData = {
        make: 'Toyota',
        model: 'Camry',
        year: 2020,
        vin: generateRandomVIN(),
        licensePlate: generateRandomLicensePlate(),
        color: 'Silver',
        mileage: 50000,
      };

      const vehicle = await createTestVehicle(testUser.id, vehicleData);

      expect(vehicle).toHaveProperty('id');
      expect(vehicle.userId).toBe(testUser.id);
      expect(vehicle.make).toBe(vehicleData.make);
      expect(vehicle.model).toBe(vehicleData.model);
      expect(vehicle.year).toBe(vehicleData.year);
      expect(vehicle.vin).toBe(vehicleData.vin);
      expect(vehicle.licensePlate).toBe(vehicleData.licensePlate);
    });

    test('should reject vehicle with invalid year (too old)', async () => {
      await expect(
        createTestVehicle(testUser.id, { year: invalidData.year.tooOld })
      ).rejects.toThrow();
    });

    test('should reject vehicle with invalid year (too new)', async () => {
      await expect(
        createTestVehicle(testUser.id, { year: invalidData.year.tooNew })
      ).rejects.toThrow();
    });

    test('should reject vehicle with duplicate VIN', async () => {
      const vin = generateRandomVIN();
      await createTestVehicle(testUser.id, { vin });

      await expect(
        createTestVehicle(testUser.id, { vin })
      ).rejects.toThrow();
    });

    test('should allow multiple vehicles for same user', async () => {
      const vehicle1 = await createTestVehicle(testUser.id);
      const vehicle2 = await createTestVehicle(testUser.id);

      expect(vehicle1.id).not.toBe(vehicle2.id);
      expect(vehicle1.userId).toBe(testUser.id);
      expect(vehicle2.userId).toBe(testUser.id);
    });

    test('should reject negative mileage', async () => {
      await expect(
        createTestVehicle(testUser.id, { mileage: -1000 })
      ).rejects.toThrow();
    });
  });

  describe('Get Vehicles', () => {
    test('should get all vehicles for a user', async () => {
      await createTestVehicle(testUser.id);
      await createTestVehicle(testUser.id);
      await createTestVehicle(testUser.id);

      const vehicles = await prisma.vehicle.findMany({
        where: { userId: testUser.id },
      });

      expect(vehicles).toHaveLength(3);
      vehicles.forEach(vehicle => {
        expect(vehicle.userId).toBe(testUser.id);
      });
    });

    test('should get vehicle by ID', async () => {
      const created = await createTestVehicle(testUser.id);

      const vehicle = await prisma.vehicle.findUnique({
        where: { id: created.id },
      });

      expect(vehicle).not.toBeNull();
      expect(vehicle.id).toBe(created.id);
    });

    test('should return null for non-existent vehicle', async () => {
      const vehicle = await prisma.vehicle.findUnique({
        where: { id: 'non-existent-id' },
      });

      expect(vehicle).toBeNull();
    });

    test('should filter vehicles by make', async () => {
      await createTestVehicle(testUser.id, { make: 'Toyota' });
      await createTestVehicle(testUser.id, { make: 'Honda' });
      await createTestVehicle(testUser.id, { make: 'Toyota' });

      const toyotaVehicles = await prisma.vehicle.findMany({
        where: {
          userId: testUser.id,
          make: 'Toyota',
        },
      });

      expect(toyotaVehicles).toHaveLength(2);
    });
  });

  describe('Update Vehicle', () => {
    test('should update vehicle details', async () => {
      const vehicle = await createTestVehicle(testUser.id);

      const updated = await prisma.vehicle.update({
        where: { id: vehicle.id },
        data: {
          mileage: 60000,
          color: 'Blue',
        },
      });

      expect(updated.mileage).toBe(60000);
      expect(updated.color).toBe('Blue');
      expect(updated.make).toBe(vehicle.make); // Unchanged
    });

    test('should update only specified fields', async () => {
      const vehicle = await createTestVehicle(testUser.id, {
        mileage: 50000,
        color: 'Silver',
      });

      const updated = await prisma.vehicle.update({
        where: { id: vehicle.id },
        data: { mileage: 55000 },
      });

      expect(updated.mileage).toBe(55000);
      expect(updated.color).toBe('Silver'); // Unchanged
    });

    test('should reject update to duplicate VIN', async () => {
      const vin = generateRandomVIN();
      await createTestVehicle(testUser.id, { vin });
      const vehicle2 = await createTestVehicle(testUser.id);

      await expect(
        prisma.vehicle.update({
          where: { id: vehicle2.id },
          data: { vin },
        })
      ).rejects.toThrow();
    });
  });

  describe('Delete Vehicle', () => {
    test('should successfully delete vehicle', async () => {
      const vehicle = await createTestVehicle(testUser.id);

      await prisma.vehicle.delete({
        where: { id: vehicle.id },
      });

      const found = await prisma.vehicle.findUnique({
        where: { id: vehicle.id },
      });

      expect(found).toBeNull();
    });

    test('should fail to delete non-existent vehicle', async () => {
      await expect(
        prisma.vehicle.delete({
          where: { id: 'non-existent-id' },
        })
      ).rejects.toThrow();
    });
  });

  describe('Service History', () => {
    test('should track vehicle with appointments', async () => {
      const vehicle = await createTestVehicle(testUser.id);
      const service = await prisma.service.create({
        data: mockVehicles[0],
      });

      // Create appointment (service history entry)
      const appointment = await prisma.appointment.create({
        data: {
          userId: testUser.id,
          vehicleId: vehicle.id,
          serviceId: service.id,
          status: 'completed',
          scheduledDate: new Date(),
          completedDate: new Date(),
        },
      });

      const appointments = await prisma.appointment.findMany({
        where: { vehicleId: vehicle.id },
      });

      expect(appointments).toHaveLength(1);
      expect(appointments[0].vehicleId).toBe(vehicle.id);
    });
  });

  describe('Vehicle Ownership', () => {
    test('should associate vehicle with correct user', async () => {
      const vehicle = await createTestVehicle(testUser.id);

      expect(vehicle.userId).toBe(testUser.id);

      const userVehicles = await prisma.vehicle.findMany({
        where: { userId: testUser.id },
      });

      expect(userVehicles).toContainEqual(
        expect.objectContaining({ id: vehicle.id })
      );
    });

    test('should not allow access to other users vehicles', async () => {
      const user1 = await createTestUser();
      const user2 = await createTestUser();

      const vehicle1 = await createTestVehicle(user1.id);

      const user2Vehicles = await prisma.vehicle.findMany({
        where: { userId: user2.id },
      });

      expect(user2Vehicles).not.toContainEqual(
        expect.objectContaining({ id: vehicle1.id })
      );
    });
  });

  describe('Vehicle Validation', () => {
    test('should validate VIN length', async () => {
      await expect(
        createTestVehicle(testUser.id, { vin: invalidData.vin.tooShort })
      ).rejects.toThrow();

      await expect(
        createTestVehicle(testUser.id, { vin: invalidData.vin.tooLong })
      ).rejects.toThrow();
    });

    test('should require all mandatory fields', async () => {
      await expect(
        prisma.vehicle.create({
          data: {
            userId: testUser.id,
            make: 'Toyota',
            // Missing required fields
          },
        })
      ).rejects.toThrow();
    });
  });
});
