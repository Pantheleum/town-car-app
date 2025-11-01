/**
 * Data Validation Test Suite
 * Tests all validation rules across the system
 */

const Joi = require('joi');

describe('Data Validation Tests', () => {
  describe('Email Validation', () => {
    const emailSchema = Joi.string().email().required();

    test('Valid email addresses should pass', () => {
      const validEmails = [
        'user@example.com',
        'john.doe@company.co.uk',
        'test+tag@domain.org',
        'admin@towncar.com',
      ];

      validEmails.forEach((email) => {
        const { error } = emailSchema.validate(email);
        expect(error).toBeUndefined();
      });
    });

    test('Invalid email addresses should fail', () => {
      const invalidEmails = [
        'notanemail',
        '@example.com',
        'user@',
        'user @example.com',
        'user@.com',
      ];

      invalidEmails.forEach((email) => {
        const { error } = emailSchema.validate(email);
        expect(error).toBeDefined();
      });
    });
  });

  describe('Phone Number Validation', () => {
    const phoneSchema = Joi.string().pattern(/^\+?[1-9]\d{1,14}$/).required();

    test('Valid phone numbers should pass', () => {
      const validPhones = [
        '+1234567890',
        '+12345678901',
        '1234567890',
        '+441234567890',
      ];

      validPhones.forEach((phone) => {
        const { error } = phoneSchema.validate(phone);
        expect(error).toBeUndefined();
      });
    });

    test('Invalid phone numbers should fail', () => {
      const invalidPhones = [
        '123',
        'abcdefghij',
        '++1234567890',
        '01234567890', // starts with 0
        'phone number',
      ];

      invalidPhones.forEach((phone) => {
        const { error } = phoneSchema.validate(phone);
        expect(error).toBeDefined();
      });
    });
  });

  describe('Password Validation', () => {
    const passwordSchema = Joi.string()
      .min(8)
      .max(128)
      .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
      .required();

    test('Strong passwords should pass', () => {
      const validPasswords = [
        'Password123!',
        'SecureP@ssw0rd',
        'MyP@ss123',
        'C0mpl3x!Pass',
      ];

      validPasswords.forEach((password) => {
        const { error } = passwordSchema.validate(password);
        expect(error).toBeUndefined();
      });
    });

    test('Weak passwords should fail', () => {
      const invalidPasswords = [
        'password', // no uppercase, number, special
        'PASSWORD', // no lowercase, number, special
        '12345678', // no letters, special
        'Pass123', // too short, no special
        'Password', // no number, special
        'Password123', // no special char
      ];

      invalidPasswords.forEach((password) => {
        const { error } = passwordSchema.validate(password);
        expect(error).toBeDefined();
      });
    });
  });

  describe('VIN Validation', () => {
    const vinSchema = Joi.string().length(17).pattern(/^[A-HJ-NPR-Z0-9]{17}$/).required();

    test('Valid VINs should pass', () => {
      const validVINs = [
        '1HGBH41JXMN109186',
        'JH4KA8260MC000000',
        '1G1YY23J9P5800001',
        'WVWZZZ3CZXE123456',
      ];

      validVINs.forEach((vin) => {
        const { error } = vinSchema.validate(vin);
        expect(error).toBeUndefined();
      });
    });

    test('Invalid VINs should fail', () => {
      const invalidVINs = [
        '1HGBH41JXMN10918', // too short
        '1HGBH41JXMN1091866', // too long
        '1HGBH41JXMN10918I', // contains I
        '1HGBH41JXMN10918O', // contains O
        '1HGBH41JXMN10918Q', // contains Q
      ];

      invalidVINs.forEach((vin) => {
        const { error } = vinSchema.validate(vin);
        expect(error).toBeDefined();
      });
    });
  });

  describe('License Plate Validation', () => {
    const plateSchema = Joi.string().min(2).max(10).pattern(/^[A-Z0-9\-\s]+$/).required();

    test('Valid license plates should pass', () => {
      const validPlates = [
        'ABC123',
        'ABC-1234',
        'CA 12345',
        'XYZ 999',
        '123ABC',
      ];

      validPlates.forEach((plate) => {
        const { error } = plateSchema.validate(plate.toUpperCase());
        expect(error).toBeUndefined();
      });
    });

    test('Invalid license plates should fail', () => {
      const invalidPlates = [
        'A', // too short
        'ABCDEFGHIJK', // too long
        'abc!123', // special chars
        '',
      ];

      invalidPlates.forEach((plate) => {
        const { error } = plateSchema.validate(plate.toUpperCase());
        expect(error).toBeDefined();
      });
    });
  });

  describe('Date Validation', () => {
    test('Future dates should be valid for appointments', () => {
      const futureDate = new Date(Date.now() + 86400000); // tomorrow
      const schema = Joi.date().min('now').required();
      const { error } = schema.validate(futureDate);
      expect(error).toBeUndefined();
    });

    test('Past dates should be invalid for appointments', () => {
      const pastDate = new Date(Date.now() - 86400000); // yesterday
      const schema = Joi.date().min('now').required();
      const { error } = schema.validate(pastDate);
      expect(error).toBeDefined();
    });

    test('Date range validation', () => {
      const today = new Date();
      const nextMonth = new Date(Date.now() + 30 * 86400000);
      const schema = Joi.date().min('now').max(nextMonth).required();

      const validDate = new Date(Date.now() + 7 * 86400000); // next week
      const invalidDate = new Date(Date.now() + 60 * 86400000); // 2 months

      expect(schema.validate(validDate).error).toBeUndefined();
      expect(schema.validate(invalidDate).error).toBeDefined();
    });
  });

  describe('Numeric Validation', () => {
    test('Price validation', () => {
      const priceSchema = Joi.number().min(0).max(100000).precision(2).required();

      expect(priceSchema.validate(99.99).error).toBeUndefined();
      expect(priceSchema.validate(0).error).toBeUndefined();
      expect(priceSchema.validate(-10).error).toBeDefined(); // negative
      expect(priceSchema.validate(150000).error).toBeDefined(); // too high
    });

    test('Year validation', () => {
      const currentYear = new Date().getFullYear();
      const yearSchema = Joi.number().integer().min(1900).max(currentYear + 1).required();

      expect(yearSchema.validate(2020).error).toBeUndefined();
      expect(yearSchema.validate(1900).error).toBeUndefined();
      expect(yearSchema.validate(currentYear + 1).error).toBeUndefined();
      expect(yearSchema.validate(1899).error).toBeDefined();
      expect(yearSchema.validate(currentYear + 2).error).toBeDefined();
    });

    test('Rating validation', () => {
      const ratingSchema = Joi.number().integer().min(1).max(5).required();

      expect(ratingSchema.validate(1).error).toBeUndefined();
      expect(ratingSchema.validate(5).error).toBeUndefined();
      expect(ratingSchema.validate(3).error).toBeUndefined();
      expect(ratingSchema.validate(0).error).toBeDefined();
      expect(ratingSchema.validate(6).error).toBeDefined();
      expect(ratingSchema.validate(3.5).error).toBeDefined(); // not integer
    });
  });

  describe('String Length Validation', () => {
    test('Name validation', () => {
      const nameSchema = Joi.string().min(2).max(100).required();

      expect(nameSchema.validate('John').error).toBeUndefined();
      expect(nameSchema.validate('A').error).toBeDefined(); // too short
      expect(nameSchema.validate('A'.repeat(101)).error).toBeDefined(); // too long
    });

    test('Description validation', () => {
      const descSchema = Joi.string().min(10).max(1000).required();

      expect(descSchema.validate('A'.repeat(50)).error).toBeUndefined();
      expect(descSchema.validate('Short').error).toBeDefined();
      expect(descSchema.validate('A'.repeat(1001)).error).toBeDefined();
    });
  });

  describe('Enum Validation', () => {
    test('Appointment status validation', () => {
      const statusSchema = Joi.string()
        .valid('PENDING', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED')
        .required();

      expect(statusSchema.validate('PENDING').error).toBeUndefined();
      expect(statusSchema.validate('CONFIRMED').error).toBeUndefined();
      expect(statusSchema.validate('INVALID').error).toBeDefined();
      expect(statusSchema.validate('pending').error).toBeDefined(); // case sensitive
    });

    test('User role validation', () => {
      const roleSchema = Joi.string().valid('CUSTOMER', 'ADMIN', 'STAFF').required();

      expect(roleSchema.validate('CUSTOMER').error).toBeUndefined();
      expect(roleSchema.validate('SUPERADMIN').error).toBeDefined();
    });
  });

  describe('Object Validation', () => {
    test('User registration validation', () => {
      const schema = Joi.object({
        name: Joi.string().min(2).max(100).required(),
        email: Joi.string().email().required(),
        phone: Joi.string().pattern(/^\+?[1-9]\d{1,14}$/).required(),
        password: Joi.string().min(8).required(),
      });

      const validUser = {
        name: 'John Doe',
        email: 'john@example.com',
        phone: '+1234567890',
        password: 'Password123!',
      };

      const invalidUser = {
        name: 'A',
        email: 'invalid-email',
        phone: '123',
        password: 'weak',
      };

      expect(schema.validate(validUser).error).toBeUndefined();
      expect(schema.validate(invalidUser).error).toBeDefined();
    });

    test('Vehicle validation', () => {
      const schema = Joi.object({
        make: Joi.string().required(),
        model: Joi.string().required(),
        year: Joi.number().integer().min(1900).max(new Date().getFullYear() + 1).required(),
        vin: Joi.string().length(17).pattern(/^[A-HJ-NPR-Z0-9]{17}$/).required(),
        licensePlate: Joi.string().min(2).max(10).required(),
      });

      const validVehicle = {
        make: 'Toyota',
        model: 'Camry',
        year: 2020,
        vin: '1HGBH41JXMN109186',
        licensePlate: 'ABC123',
      };

      expect(schema.validate(validVehicle).error).toBeUndefined();
    });
  });

  describe('Array Validation', () => {
    test('Service IDs array validation', () => {
      const schema = Joi.array().items(Joi.string().uuid()).min(1).max(10).required();

      const validArray = [
        '123e4567-e89b-12d3-a456-426614174000',
        '223e4567-e89b-12d3-a456-426614174001',
      ];

      const emptyArray = [];
      const tooLong = new Array(11).fill('123e4567-e89b-12d3-a456-426614174000');

      expect(schema.validate(validArray).error).toBeUndefined();
      expect(schema.validate(emptyArray).error).toBeDefined();
      expect(schema.validate(tooLong).error).toBeDefined();
    });
  });

  describe('Conditional Validation', () => {
    test('Credit card validation (conditional)', () => {
      const schema = Joi.object({
        paymentMethod: Joi.string().valid('card', 'cash').required(),
        cardNumber: Joi.when('paymentMethod', {
          is: 'card',
          then: Joi.string().creditCard().required(),
          otherwise: Joi.forbidden(),
        }),
      });

      const cardPayment = {
        paymentMethod: 'card',
        cardNumber: '4242424242424242',
      };

      const cashPayment = {
        paymentMethod: 'cash',
      };

      expect(schema.validate(cardPayment).error).toBeUndefined();
      expect(schema.validate(cashPayment).error).toBeUndefined();
    });
  });

  describe('Custom Validation', () => {
    test('Custom business hours validation', () => {
      const schema = Joi.object({
        openTime: Joi.string().pattern(/^([01]\d|2[0-3]):([0-5]\d)$/).required(),
        closeTime: Joi.string().pattern(/^([01]\d|2[0-3]):([0-5]\d)$/).required(),
      }).custom((value, helpers) => {
        const [openHour, openMin] = value.openTime.split(':').map(Number);
        const [closeHour, closeMin] = value.closeTime.split(':').map(Number);

        const openMinutes = openHour * 60 + openMin;
        const closeMinutes = closeHour * 60 + closeMin;

        if (closeMinutes <= openMinutes) {
          return helpers.error('close time must be after open time');
        }

        return value;
      });

      const validHours = { openTime: '09:00', closeTime: '17:00' };
      const invalidHours = { openTime: '17:00', closeTime: '09:00' };

      expect(schema.validate(validHours).error).toBeUndefined();
      expect(schema.validate(invalidHours).error).toBeDefined();
    });
  });

  describe('Sanitization', () => {
    test('Trim whitespace', () => {
      const schema = Joi.string().trim().required();

      const { value } = schema.validate('  test  ');
      expect(value).toBe('test');
    });

    test('Lowercase email', () => {
      const schema = Joi.string().email().lowercase().required();

      const { value } = schema.validate('USER@EXAMPLE.COM');
      expect(value).toBe('user@example.com');
    });

    test('Uppercase VIN', () => {
      const schema = Joi.string().uppercase().required();

      const { value } = schema.validate('abc123');
      expect(value).toBe('ABC123');
    });
  });
});

describe('Integration Validation Tests', () => {
  test('Complete appointment booking validation', () => {
    const schema = Joi.object({
      serviceId: Joi.string().required(),
      vehicleId: Joi.string().required(),
      scheduledDate: Joi.date().min('now').required(),
      notes: Joi.string().max(500).optional(),
    });

    const validBooking = {
      serviceId: '123',
      vehicleId: '456',
      scheduledDate: new Date(Date.now() + 86400000),
      notes: 'Please check brakes',
    };

    expect(schema.validate(validBooking).error).toBeUndefined();
  });

  test('Complete payment validation', () => {
    const schema = Joi.object({
      appointmentId: Joi.string().required(),
      amount: Joi.number().min(0).precision(2).required(),
      paymentMethod: Joi.string().valid('card', 'cash').required(),
      cardToken: Joi.when('paymentMethod', {
        is: 'card',
        then: Joi.string().required(),
        otherwise: Joi.forbidden(),
      }),
    });

    const validPayment = {
      appointmentId: '789',
      amount: 99.99,
      paymentMethod: 'card',
      cardToken: 'tok_visa',
    };

    expect(schema.validate(validPayment).error).toBeUndefined();
  });
});
