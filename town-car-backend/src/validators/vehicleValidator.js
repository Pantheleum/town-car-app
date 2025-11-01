const { body, param, query, validationResult } = require('express-validator');
const AppError = require('../utils/AppError');

/**
 * Validation middleware handler
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const errorMessages = errors.array().map((err) => err.msg);
    throw new AppError(errorMessages.join(', '), 400);
  }
  next();
};

/**
 * VIN validation regex (17 characters, alphanumeric, excluding I, O, Q)
 */
const VIN_REGEX = /^[A-HJ-NPR-Z0-9]{17}$/;

/**
 * License plate validation (flexible format)
 */
const LICENSE_PLATE_REGEX = /^[A-Z0-9-]{2,10}$/i;

/**
 * Vehicle creation validation
 */
exports.createVehicleValidation = [
  body('makeId')
    .notEmpty()
    .withMessage('Vehicle make is required')
    .isUUID()
    .withMessage('Invalid make ID format'),

  body('modelId')
    .notEmpty()
    .withMessage('Vehicle model is required')
    .isUUID()
    .withMessage('Invalid model ID format'),

  body('licensePlate')
    .notEmpty()
    .withMessage('License plate is required')
    .trim()
    .matches(LICENSE_PLATE_REGEX)
    .withMessage('Invalid license plate format')
    .toUpperCase(),

  body('vin')
    .optional()
    .trim()
    .matches(VIN_REGEX)
    .withMessage('Invalid VIN format. VIN must be 17 characters, alphanumeric (excluding I, O, Q)')
    .toUpperCase(),

  body('year')
    .notEmpty()
    .withMessage('Vehicle year is required')
    .isInt({ min: 1900, max: new Date().getFullYear() + 1 })
    .withMessage(`Year must be between 1900 and ${new Date().getFullYear() + 1}`),

  body('color')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Color must be between 2 and 50 characters'),

  body('mileage')
    .optional()
    .isInt({ min: 0, max: 1000000 })
    .withMessage('Mileage must be between 0 and 1,000,000'),

  body('fuelType')
    .optional()
    .trim()
    .isIn(['Gasoline', 'Diesel', 'Electric', 'Hybrid', 'Plug-in Hybrid', 'Natural Gas', 'Other'])
    .withMessage('Invalid fuel type'),

  body('transmissionType')
    .optional()
    .trim()
    .isIn(['Automatic', 'Manual', 'CVT', 'Semi-Automatic', 'Other'])
    .withMessage('Invalid transmission type'),

  body('engineSize')
    .optional()
    .trim()
    .isLength({ max: 20 })
    .withMessage('Engine size must be at most 20 characters'),

  body('nickname')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Nickname must be between 2 and 50 characters'),

  body('purchaseDate')
    .optional()
    .isISO8601()
    .withMessage('Invalid purchase date format')
    .custom((value) => {
      if (new Date(value) > new Date()) {
        throw new Error('Purchase date cannot be in the future');
      }
      return true;
    }),

  body('insuranceProvider')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Insurance provider must be between 2 and 100 characters'),

  body('insurancePolicyNumber')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Insurance policy number must be between 2 and 50 characters'),

  body('insuranceExpiryDate')
    .optional()
    .isISO8601()
    .withMessage('Invalid insurance expiry date format'),

  body('insuranceStatus')
    .optional()
    .isIn(['ACTIVE', 'EXPIRED', 'PENDING', 'CANCELLED'])
    .withMessage('Invalid insurance status'),

  body('registrationNumber')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Registration number must be between 2 and 50 characters'),

  body('registrationExpiry')
    .optional()
    .isISO8601()
    .withMessage('Invalid registration expiry date format'),

  body('notes')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Notes must be at most 1000 characters'),

  validate,
];

/**
 * Vehicle update validation
 */
exports.updateVehicleValidation = [
  param('id').isUUID().withMessage('Invalid vehicle ID format'),

  body('makeId').optional().isUUID().withMessage('Invalid make ID format'),

  body('modelId').optional().isUUID().withMessage('Invalid model ID format'),

  body('licensePlate')
    .optional()
    .trim()
    .matches(LICENSE_PLATE_REGEX)
    .withMessage('Invalid license plate format')
    .toUpperCase(),

  body('vin')
    .optional()
    .trim()
    .matches(VIN_REGEX)
    .withMessage('Invalid VIN format. VIN must be 17 characters, alphanumeric (excluding I, O, Q)')
    .toUpperCase(),

  body('year')
    .optional()
    .isInt({ min: 1900, max: new Date().getFullYear() + 1 })
    .withMessage(`Year must be between 1900 and ${new Date().getFullYear() + 1}`),

  body('color')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Color must be between 2 and 50 characters'),

  body('mileage')
    .optional()
    .isInt({ min: 0, max: 1000000 })
    .withMessage('Mileage must be between 0 and 1,000,000'),

  body('fuelType')
    .optional()
    .trim()
    .isIn(['Gasoline', 'Diesel', 'Electric', 'Hybrid', 'Plug-in Hybrid', 'Natural Gas', 'Other'])
    .withMessage('Invalid fuel type'),

  body('transmissionType')
    .optional()
    .trim()
    .isIn(['Automatic', 'Manual', 'CVT', 'Semi-Automatic', 'Other'])
    .withMessage('Invalid transmission type'),

  body('engineSize')
    .optional()
    .trim()
    .isLength({ max: 20 })
    .withMessage('Engine size must be at most 20 characters'),

  body('nickname')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Nickname must be between 2 and 50 characters'),

  body('purchaseDate')
    .optional()
    .isISO8601()
    .withMessage('Invalid purchase date format')
    .custom((value) => {
      if (new Date(value) > new Date()) {
        throw new Error('Purchase date cannot be in the future');
      }
      return true;
    }),

  body('insuranceProvider')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Insurance provider must be between 2 and 100 characters'),

  body('insurancePolicyNumber')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Insurance policy number must be between 2 and 50 characters'),

  body('insuranceExpiryDate')
    .optional()
    .isISO8601()
    .withMessage('Invalid insurance expiry date format'),

  body('insuranceStatus')
    .optional()
    .isIn(['ACTIVE', 'EXPIRED', 'PENDING', 'CANCELLED'])
    .withMessage('Invalid insurance status'),

  body('registrationNumber')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Registration number must be between 2 and 50 characters'),

  body('registrationExpiry')
    .optional()
    .isISO8601()
    .withMessage('Invalid registration expiry date format'),

  body('notes')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Notes must be at most 1000 characters'),

  body('isActive').optional().isBoolean().withMessage('isActive must be a boolean'),

  validate,
];

/**
 * Vehicle ID param validation
 */
exports.vehicleIdValidation = [
  param('id').isUUID().withMessage('Invalid vehicle ID format'),
  validate,
];

/**
 * Update mileage validation
 */
exports.updateMileageValidation = [
  param('id').isUUID().withMessage('Invalid vehicle ID format'),

  body('mileage')
    .notEmpty()
    .withMessage('Mileage is required')
    .isInt({ min: 0, max: 1000000 })
    .withMessage('Mileage must be between 0 and 1,000,000'),

  validate,
];

/**
 * Get vehicles query validation
 */
exports.getVehiclesQueryValidation = [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),

  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),

  query('customerId').optional().isUUID().withMessage('Invalid customer ID format'),

  query('makeId').optional().isUUID().withMessage('Invalid make ID format'),

  query('modelId').optional().isUUID().withMessage('Invalid model ID format'),

  query('year')
    .optional()
    .isInt({ min: 1900, max: new Date().getFullYear() + 1 })
    .withMessage('Invalid year'),

  query('isActive').optional().isBoolean().withMessage('isActive must be a boolean'),

  query('search').optional().trim().isLength({ min: 1, max: 100 }).withMessage('Invalid search'),

  validate,
];

/**
 * Make ID param validation
 */
exports.makeIdValidation = [
  param('makeId').isUUID().withMessage('Invalid make ID format'),
  validate,
];
