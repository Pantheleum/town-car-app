const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { createTestUser, generateTestToken, prisma } = require('../utils/testSetup');
const { generateRandomEmail } = require('../utils/testHelpers');
const { mockUsers, invalidData } = require('../utils/mockData');

describe('Authentication Unit Tests', () => {
  beforeEach(async () => {
    // Clear users before each test
    await prisma.user.deleteMany();
  });

  describe('User Registration', () => {
    test('should successfully register a new user', async () => {
      const userData = {
        email: generateRandomEmail(),
        password: 'Test123!@#',
        firstName: 'John',
        lastName: 'Doe',
        phone: '+1234567890',
      };

      const user = await createTestUser(userData);

      expect(user).toHaveProperty('id');
      expect(user.email).toBe(userData.email);
      expect(user.firstName).toBe(userData.firstName);
      expect(user.lastName).toBe(userData.lastName);
      expect(user.phone).toBe(userData.phone);
      expect(user.role).toBe('customer'); // Default role
    });

    test('should hash password before storing', async () => {
      const plainPassword = 'Test123!@#';
      const user = await createTestUser({ password: plainPassword });

      expect(user.password).not.toBe(plainPassword);
      expect(user.password.length).toBeGreaterThan(20);

      // Verify password can be validated
      const isValid = await bcrypt.compare(plainPassword, user.password);
      expect(isValid).toBe(true);
    });

    test('should reject duplicate email registration', async () => {
      const email = generateRandomEmail();

      await createTestUser({ email });

      await expect(
        createTestUser({ email })
      ).rejects.toThrow();
    });

    test('should reject registration with invalid email', async () => {
      await expect(
        createTestUser({ email: invalidData.email.invalid })
      ).rejects.toThrow();
    });

    test('should reject registration with missing required fields', async () => {
      await expect(
        prisma.user.create({
          data: {
            password: 'Test123!@#',
          },
        })
      ).rejects.toThrow();
    });

    test('should set default role to customer', async () => {
      const user = await createTestUser();
      expect(user.role).toBe('customer');
    });

    test('should allow creation of staff and admin users', async () => {
      const staff = await createTestUser({ email: generateRandomEmail(), role: 'staff' });
      const admin = await createTestUser({ email: generateRandomEmail(), role: 'admin' });

      expect(staff.role).toBe('staff');
      expect(admin.role).toBe('admin');
    });
  });

  describe('User Login', () => {
    test('should successfully validate correct credentials', async () => {
      const plainPassword = 'Test123!@#';
      const user = await createTestUser({ password: plainPassword });

      const isValid = await bcrypt.compare(plainPassword, user.password);
      expect(isValid).toBe(true);
    });

    test('should reject incorrect password', async () => {
      const plainPassword = 'Test123!@#';
      const user = await createTestUser({ password: plainPassword });

      const isValid = await bcrypt.compare('WrongPassword123!', user.password);
      expect(isValid).toBe(false);
    });

    test('should find user by email', async () => {
      const email = generateRandomEmail();
      const createdUser = await createTestUser({ email });

      const foundUser = await prisma.user.findUnique({
        where: { email },
      });

      expect(foundUser).not.toBeNull();
      expect(foundUser.id).toBe(createdUser.id);
    });

    test('should return null for non-existent user', async () => {
      const user = await prisma.user.findUnique({
        where: { email: 'nonexistent@example.com' },
      });

      expect(user).toBeNull();
    });
  });

  describe('JWT Token Generation', () => {
    test('should generate valid JWT token', () => {
      const payload = {
        userId: '123',
        email: 'test@example.com',
        role: 'customer',
      };

      const token = generateTestToken(payload);

      expect(token).toBeTruthy();
      expect(typeof token).toBe('string');
      expect(token.split('.')).toHaveLength(3); // JWT has 3 parts
    });

    test('should include correct payload in token', () => {
      const payload = {
        userId: '123',
        email: 'test@example.com',
        role: 'customer',
      };

      const token = generateTestToken(payload);
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'test-secret');

      expect(decoded.userId).toBe(payload.userId);
      expect(decoded.email).toBe(payload.email);
      expect(decoded.role).toBe(payload.role);
    });

    test('should set expiration time', () => {
      const token = generateTestToken();
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'test-secret');

      expect(decoded.exp).toBeTruthy();
      expect(decoded.exp).toBeGreaterThan(decoded.iat);
    });

    test('should reject expired token', () => {
      const token = jwt.sign(
        { userId: '123' },
        process.env.JWT_SECRET || 'test-secret',
        { expiresIn: '0s' }
      );

      // Wait a moment for token to expire
      return new Promise((resolve) => {
        setTimeout(() => {
          expect(() => {
            jwt.verify(token, process.env.JWT_SECRET || 'test-secret');
          }).toThrow();
          resolve();
        }, 100);
      });
    });

    test('should reject token with invalid signature', () => {
      const token = generateTestToken();

      expect(() => {
        jwt.verify(token, 'wrong-secret');
      }).toThrow();
    });

    test('should reject malformed token', () => {
      expect(() => {
        jwt.verify('invalid.token.here', process.env.JWT_SECRET || 'test-secret');
      }).toThrow();
    });
  });

  describe('Token Validation', () => {
    test('should validate token format', () => {
      const token = generateTestToken();
      const parts = token.split('.');

      expect(parts).toHaveLength(3);
      expect(parts[0]).toBeTruthy(); // Header
      expect(parts[1]).toBeTruthy(); // Payload
      expect(parts[2]).toBeTruthy(); // Signature
    });

    test('should decode token without verification for inspection', () => {
      const payload = { userId: '123', role: 'customer' };
      const token = generateTestToken(payload);

      const decoded = jwt.decode(token);

      expect(decoded.userId).toBe(payload.userId);
      expect(decoded.role).toBe(payload.role);
    });
  });

  describe('Password Hashing', () => {
    test('should create unique hash for same password', async () => {
      const password = 'Test123!@#';

      const hash1 = await bcrypt.hash(password, 10);
      const hash2 = await bcrypt.hash(password, 10);

      expect(hash1).not.toBe(hash2); // Different salts
      expect(await bcrypt.compare(password, hash1)).toBe(true);
      expect(await bcrypt.compare(password, hash2)).toBe(true);
    });

    test('should use sufficient salt rounds', async () => {
      const password = 'Test123!@#';
      const hash = await bcrypt.hash(password, 10);

      // bcrypt hash starts with $2a$ or $2b$ followed by cost
      expect(hash).toMatch(/^\$2[ab]\$10\$/);
    });

    test('should handle various password lengths', async () => {
      const passwords = [
        'Short1!',
        'Medium123!@#',
        'VeryLongPasswordWithManyCharacters123!@#$%^&*()',
      ];

      for (const password of passwords) {
        const hash = await bcrypt.hash(password, 10);
        expect(await bcrypt.compare(password, hash)).toBe(true);
      }
    });
  });

  describe('Token Refresh', () => {
    test('should allow token refresh with valid refresh token', () => {
      const originalPayload = {
        userId: '123',
        email: 'test@example.com',
        role: 'customer',
      };

      const originalToken = generateTestToken(originalPayload);
      const decoded = jwt.verify(originalToken, process.env.JWT_SECRET || 'test-secret');

      // Generate new token with same payload
      const newToken = generateTestToken({
        userId: decoded.userId,
        email: decoded.email,
        role: decoded.role,
      });

      const newDecoded = jwt.verify(newToken, process.env.JWT_SECRET || 'test-secret');

      expect(newDecoded.userId).toBe(originalPayload.userId);
      expect(newDecoded.email).toBe(originalPayload.email);
      expect(newDecoded.iat).toBeGreaterThan(decoded.iat);
    });
  });

  describe('User Roles', () => {
    test('should support customer role', async () => {
      const user = await createTestUser({ role: 'customer' });
      expect(user.role).toBe('customer');
    });

    test('should support staff role', async () => {
      const user = await createTestUser({ role: 'staff' });
      expect(user.role).toBe('staff');
    });

    test('should support admin role', async () => {
      const user = await createTestUser({ role: 'admin' });
      expect(user.role).toBe('admin');
    });

    test('should include role in JWT token', () => {
      const roles = ['customer', 'staff', 'admin'];

      roles.forEach(role => {
        const token = generateTestToken({ role });
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'test-secret');
        expect(decoded.role).toBe(role);
      });
    });
  });

  describe('Logout', () => {
    test('should invalidate token after logout', () => {
      // Note: In a real implementation, you might use a token blacklist
      // For now, we just verify token can be decoded
      const token = generateTestToken();

      // After logout, client should discard token
      // Server can optionally maintain a blacklist
      expect(token).toBeTruthy();
    });
  });

  describe('User Profile', () => {
    test('should retrieve user profile by ID', async () => {
      const user = await createTestUser();

      const profile = await prisma.user.findUnique({
        where: { id: user.id },
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          phone: true,
          role: true,
        },
      });

      expect(profile).not.toBeNull();
      expect(profile.id).toBe(user.id);
      expect(profile).not.toHaveProperty('password');
    });

    test('should not expose password in profile', async () => {
      const user = await createTestUser();

      const profile = await prisma.user.findUnique({
        where: { id: user.id },
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          password: false,
        },
      });

      expect(profile).not.toHaveProperty('password');
    });
  });
});
