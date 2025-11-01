const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const prisma = new PrismaClient();

/**
 * Setup test database
 * Clears all tables before tests
 */
async function setupTestDatabase() {
  try {
    // Clear all tables in reverse order (respecting foreign keys)
    await prisma.payment.deleteMany();
    await prisma.notification.deleteMany();
    await prisma.appointment.deleteMany();
    await prisma.vehicle.deleteMany();
    await prisma.service.deleteMany();
    await prisma.user.deleteMany();

    console.log('✓ Test database cleared');
  } catch (error) {
    console.error('Error setting up test database:', error);
    throw error;
  }
}

/**
 * Teardown test database
 * Cleans up after all tests
 */
async function teardownTestDatabase() {
  try {
    await prisma.$disconnect();
    console.log('✓ Test database disconnected');
  } catch (error) {
    console.error('Error tearing down test database:', error);
    throw error;
  }
}

/**
 * Clear specific table
 * @param {string} tableName - Name of table to clear
 */
async function clearTable(tableName) {
  try {
    await prisma[tableName].deleteMany();
  } catch (error) {
    console.error(`Error clearing table ${tableName}:`, error);
    throw error;
  }
}

/**
 * Create test user with hashed password
 * @param {Object} userData - User data
 * @returns {Promise<Object>} Created user
 */
async function createTestUser(userData = {}) {
  const defaultUser = {
    email: 'test@example.com',
    password: 'Test123!@#',
    firstName: 'Test',
    lastName: 'User',
    phone: '+1234567890',
    role: 'customer',
  };

  const user = { ...defaultUser, ...userData };

  // Hash password
  const hashedPassword = await bcrypt.hash(user.password, 10);

  const createdUser = await prisma.user.create({
    data: {
      ...user,
      password: hashedPassword,
    },
  });

  return {
    ...createdUser,
    plainPassword: user.password, // Store plain password for testing
  };
}

/**
 * Create multiple test users
 * @param {number} count - Number of users to create
 * @returns {Promise<Array>} Created users
 */
async function createTestUsers(count = 3) {
  const users = [];

  for (let i = 0; i < count; i++) {
    const user = await createTestUser({
      email: `test${i}@example.com`,
      firstName: `Test${i}`,
      lastName: `User${i}`,
      phone: `+123456789${i}`,
    });
    users.push(user);
  }

  return users;
}

/**
 * Generate JWT token for testing
 * @param {Object} payload - Token payload
 * @returns {string} JWT token
 */
function generateTestToken(payload = {}) {
  const defaultPayload = {
    userId: '1',
    email: 'test@example.com',
    role: 'customer',
  };

  return jwt.sign(
    { ...defaultPayload, ...payload },
    process.env.JWT_SECRET || 'test-secret',
    { expiresIn: '1h' }
  );
}

/**
 * Seed test data
 * Creates a complete test dataset
 */
async function seedTestData() {
  try {
    // Create users
    const customer = await createTestUser({
      email: 'customer@test.com',
      role: 'customer',
    });

    const staff = await createTestUser({
      email: 'staff@test.com',
      role: 'staff',
    });

    const admin = await createTestUser({
      email: 'admin@test.com',
      role: 'admin',
    });

    // Create services
    const services = await prisma.service.createMany({
      data: [
        {
          name: 'Oil Change',
          description: 'Complete oil change service',
          price: 49.99,
          duration: 30,
          category: 'maintenance',
        },
        {
          name: 'Brake Inspection',
          description: 'Comprehensive brake system check',
          price: 79.99,
          duration: 45,
          category: 'inspection',
        },
        {
          name: 'Tire Rotation',
          description: 'Rotate all four tires',
          price: 39.99,
          duration: 30,
          category: 'maintenance',
        },
      ],
    });

    // Create vehicle for customer
    const vehicle = await prisma.vehicle.create({
      data: {
        userId: customer.id,
        make: 'Toyota',
        model: 'Camry',
        year: 2020,
        vin: 'TEST1234567890ABC',
        licensePlate: 'TEST123',
        color: 'Silver',
        mileage: 50000,
      },
    });

    console.log('✓ Test data seeded');

    return {
      users: { customer, staff, admin },
      services,
      vehicle,
    };
  } catch (error) {
    console.error('Error seeding test data:', error);
    throw error;
  }
}

/**
 * Reset database sequences
 * Useful for consistent ID generation in tests
 */
async function resetSequences() {
  try {
    // This is PostgreSQL specific
    // Adjust for other databases if needed
    await prisma.$executeRaw`ALTER SEQUENCE users_id_seq RESTART WITH 1`;
    await prisma.$executeRaw`ALTER SEQUENCE vehicles_id_seq RESTART WITH 1`;
    await prisma.$executeRaw`ALTER SEQUENCE services_id_seq RESTART WITH 1`;
    await prisma.$executeRaw`ALTER SEQUENCE appointments_id_seq RESTART WITH 1`;
    await prisma.$executeRaw`ALTER SEQUENCE payments_id_seq RESTART WITH 1`;
    await prisma.$executeRaw`ALTER SEQUENCE notifications_id_seq RESTART WITH 1`;
  } catch (error) {
    // Sequences might not exist in all environments
    console.log('Note: Could not reset sequences (may not be supported)');
  }
}

/**
 * Wait for condition
 * Useful for async operations
 */
async function waitFor(condition, timeout = 5000, interval = 100) {
  const startTime = Date.now();

  while (Date.now() - startTime < timeout) {
    if (await condition()) {
      return true;
    }
    await new Promise(resolve => setTimeout(resolve, interval));
  }

  throw new Error('Timeout waiting for condition');
}

module.exports = {
  prisma,
  setupTestDatabase,
  teardownTestDatabase,
  clearTable,
  createTestUser,
  createTestUsers,
  generateTestToken,
  seedTestData,
  resetSequences,
  waitFor,
};
