const { prisma } = require('../utils/testSetup');
const { createTestService } = require('../utils/testHelpers');
const { mockServices, invalidData } = require('../utils/mockData');

describe('Service Catalog Unit Tests', () => {
  beforeEach(async () => {
    await prisma.service.deleteMany();
  });

  describe('Create Service', () => {
    test('should successfully create a service', async () => {
      const service = await createTestService({
        name: 'Oil Change',
        price: 49.99,
        duration: 30,
      });

      expect(service).toHaveProperty('id');
      expect(service.name).toBe('Oil Change');
      expect(service.price).toBe(49.99);
      expect(service.duration).toBe(30);
    });

    test('should reject service with negative price', async () => {
      await expect(
        createTestService({ price: invalidData.price.negative })
      ).rejects.toThrow();
    });

    test('should reject service with zero price', async () => {
      await expect(
        createTestService({ price: invalidData.price.zero })
      ).rejects.toThrow();
    });

    test('should set default isActive to true', async () => {
      const service = await createTestService();
      expect(service.isActive).toBe(true);
    });
  });

  describe('List Services', () => {
    test('should list all active services', async () => {
      await createTestService({ isActive: true });
      await createTestService({ isActive: true });
      await createTestService({ isActive: false });

      const services = await prisma.service.findMany({
        where: { isActive: true },
      });

      expect(services).toHaveLength(2);
    });

    test('should filter services by category', async () => {
      await createTestService({ category: 'maintenance' });
      await createTestService({ category: 'inspection' });
      await createTestService({ category: 'maintenance' });

      const maintenanceServices = await prisma.service.findMany({
        where: { category: 'maintenance' },
      });

      expect(maintenanceServices).toHaveLength(2);
    });

    test('should sort services by price', async () => {
      await createTestService({ price: 79.99 });
      await createTestService({ price: 39.99 });
      await createTestService({ price: 59.99 });

      const services = await prisma.service.findMany({
        orderBy: { price: 'asc' },
      });

      expect(services[0].price).toBe(39.99);
      expect(services[1].price).toBe(59.99);
      expect(services[2].price).toBe(79.99);
    });
  });

  describe('Update Service', () => {
    test('should update service details', async () => {
      const service = await createTestService({ price: 49.99 });

      const updated = await prisma.service.update({
        where: { id: service.id },
        data: { price: 54.99 },
      });

      expect(updated.price).toBe(54.99);
    });

    test('should deactivate service', async () => {
      const service = await createTestService({ isActive: true });

      const updated = await prisma.service.update({
        where: { id: service.id },
        data: { isActive: false },
      });

      expect(updated.isActive).toBe(false);
    });
  });

  describe('Delete Service', () => {
    test('should delete service', async () => {
      const service = await createTestService();

      await prisma.service.delete({
        where: { id: service.id },
      });

      const found = await prisma.service.findUnique({
        where: { id: service.id },
      });

      expect(found).toBeNull();
    });
  });

  describe('Search Services', () => {
    test('should search services by name', async () => {
      await createTestService({ name: 'Oil Change' });
      await createTestService({ name: 'Brake Inspection' });
      await createTestService({ name: 'Oil Filter Replacement' });

      const services = await prisma.service.findMany({
        where: {
          name: {
            contains: 'Oil',
            mode: 'insensitive',
          },
        },
      });

      expect(services).toHaveLength(2);
    });
  });
});
