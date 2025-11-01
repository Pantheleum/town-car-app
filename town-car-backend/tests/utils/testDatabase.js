const { prisma } = require('./testSetup');

/**
 * Clear entire database
 * Removes all data from all tables
 */
async function clearDatabase() {
  const tables = [
    'payment',
    'notification',
    'appointment',
    'vehicle',
    'service',
    'user',
  ];

  for (const table of tables) {
    await prisma[table].deleteMany();
  }

  console.log('✓ Database cleared');
}

/**
 * Seed test database with comprehensive data
 */
async function seedTestDatabase() {
  const bcrypt = require('bcryptjs');

  // Create users
  const customerPassword = await bcrypt.hash('Customer123!@#', 10);
  const staffPassword = await bcrypt.hash('Staff123!@#', 10);
  const adminPassword = await bcrypt.hash('Admin123!@#', 10);

  const customer = await prisma.user.create({
    data: {
      email: 'customer@test.com',
      password: customerPassword,
      firstName: 'John',
      lastName: 'Doe',
      phone: '+1234567890',
      role: 'customer',
    },
  });

  const staff = await prisma.user.create({
    data: {
      email: 'staff@test.com',
      password: staffPassword,
      firstName: 'Jane',
      lastName: 'Smith',
      phone: '+1234567891',
      role: 'staff',
    },
  });

  const admin = await prisma.user.create({
    data: {
      email: 'admin@test.com',
      password: adminPassword,
      firstName: 'Admin',
      lastName: 'User',
      phone: '+1234567892',
      role: 'admin',
    },
  });

  // Create services
  const oilChange = await prisma.service.create({
    data: {
      name: 'Oil Change',
      description: 'Complete oil and filter change service',
      price: 49.99,
      duration: 30,
      category: 'maintenance',
      isActive: true,
    },
  });

  const brakeInspection = await prisma.service.create({
    data: {
      name: 'Brake Inspection',
      description: 'Comprehensive brake system inspection',
      price: 79.99,
      duration: 45,
      category: 'inspection',
      isActive: true,
    },
  });

  const tireRotation = await prisma.service.create({
    data: {
      name: 'Tire Rotation',
      description: 'Rotate all four tires for even wear',
      price: 39.99,
      duration: 30,
      category: 'maintenance',
      isActive: true,
    },
  });

  // Create vehicles
  const vehicle1 = await prisma.vehicle.create({
    data: {
      userId: customer.id,
      make: 'Toyota',
      model: 'Camry',
      year: 2020,
      vin: 'TEST1234567890ABC',
      licensePlate: 'ABC123',
      color: 'Silver',
      mileage: 50000,
    },
  });

  const vehicle2 = await prisma.vehicle.create({
    data: {
      userId: customer.id,
      make: 'Honda',
      model: 'Civic',
      year: 2021,
      vin: 'TEST1234567890DEF',
      licensePlate: 'DEF456',
      color: 'Blue',
      mileage: 30000,
    },
  });

  // Create appointments
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(10, 0, 0, 0);

  const appointment1 = await prisma.appointment.create({
    data: {
      userId: customer.id,
      vehicleId: vehicle1.id,
      serviceId: oilChange.id,
      status: 'pending',
      scheduledDate: tomorrow,
      notes: 'Regular maintenance',
    },
  });

  // Create notification
  await prisma.notification.create({
    data: {
      userId: customer.id,
      type: 'appointment_confirmed',
      title: 'Appointment Confirmed',
      message: 'Your appointment has been confirmed',
      isRead: false,
    },
  });

  console.log('✓ Test database seeded');

  return {
    users: { customer, staff, admin },
    services: { oilChange, brakeInspection, tireRotation },
    vehicles: { vehicle1, vehicle2 },
    appointments: { appointment1 },
  };
}

/**
 * Reset auto-increment sequences
 * PostgreSQL specific
 */
async function resetSequences() {
  try {
    await prisma.$executeRawUnsafe('ALTER SEQUENCE "User_id_seq" RESTART WITH 1');
    await prisma.$executeRawUnsafe('ALTER SEQUENCE "Vehicle_id_seq" RESTART WITH 1');
    await prisma.$executeRawUnsafe('ALTER SEQUENCE "Service_id_seq" RESTART WITH 1');
    await prisma.$executeRawUnsafe('ALTER SEQUENCE "Appointment_id_seq" RESTART WITH 1');
    await prisma.$executeRawUnsafe('ALTER SEQUENCE "Payment_id_seq" RESTART WITH 1');
    await prisma.$executeRawUnsafe('ALTER SEQUENCE "Notification_id_seq" RESTART WITH 1');
    console.log('✓ Sequences reset');
  } catch (error) {
    console.log('Note: Could not reset sequences (may not be supported in this environment)');
  }
}

/**
 * Get database statistics
 */
async function getDatabaseStats() {
  const userCount = await prisma.user.count();
  const vehicleCount = await prisma.vehicle.count();
  const serviceCount = await prisma.service.count();
  const appointmentCount = await prisma.appointment.count();
  const paymentCount = await prisma.payment.count();
  const notificationCount = await prisma.notification.count();

  return {
    users: userCount,
    vehicles: vehicleCount,
    services: serviceCount,
    appointments: appointmentCount,
    payments: paymentCount,
    notifications: notificationCount,
  };
}

/**
 * Verify database is empty
 */
async function verifyDatabaseEmpty() {
  const stats = await getDatabaseStats();
  const isEmpty = Object.values(stats).every(count => count === 0);

  if (!isEmpty) {
    console.warn('Warning: Database is not empty', stats);
  }

  return isEmpty;
}

/**
 * Create minimal test data
 * For tests that need basic data
 */
async function createMinimalTestData() {
  const { createTestUser } = require('./testSetup');
  const { createTestVehicle, createTestService } = require('./testHelpers');

  const user = await createTestUser();
  const vehicle = await createTestVehicle(user.id);
  const service = await createTestService();

  return { user, vehicle, service };
}

module.exports = {
  clearDatabase,
  seedTestDatabase,
  resetSequences,
  getDatabaseStats,
  verifyDatabaseEmpty,
  createMinimalTestData,
};
