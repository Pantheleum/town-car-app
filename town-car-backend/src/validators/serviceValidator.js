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
 * Service categories enum
 */
const VALID_CATEGORIES = [
  'OIL_CHANGE',
  'BRAKE_SERVICE',
  'TIRE_SERVICE',
  'ENGINE_REPAIR',
  'TRANSMISSION',
  'ELECTRICAL',
  'AC_HEATING',
  'INSPECTION',
  'DETAILING',
  'DIAGNOSTIC',
  'BATTERY',
  'ALIGNMENT',
  'SUSPENSION',
  'EXHAUST',
  'OTHER',
];

/**
 * Service creation validation
 */
exports.createServiceValidation = [
  body('name')
    .notEmpty()
    .withMessage('Service name is required')
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage('Service name must be between 3 and 100 characters'),

  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Description must be at most 1000 characters'),

  body('category')
    .notEmpty()
    .withMessage('Service category is required')
    .isIn(VALID_CATEGORIES)
    .withMessage('Invalid service category'),

  body('basePrice')
    .notEmpty()
    .withMessage('Base price is required')
    .isFloat({ min: 0, max: 100000 })
    .withMessage('Base price must be between 0 and 100,000'),

  body('duration')
    .notEmpty()
    .withMessage('Service duration is required')
    .isInt({ min: 1, max: 1440 })
    .withMessage('Duration must be between 1 and 1440 minutes (24 hours)'),

  body('requiresInspection')
    .optional()
    .isBoolean()
    .withMessage('requiresInspection must be a boolean'),

  body('warrantyDuration')
    .optional()
    .isInt({ min: 1, max: 3650 })
    .withMessage('Warranty duration must be between 1 and 3650 days (10 years)'),

  body('imageUrl')
    .optional()
    .trim()
    .isURL()
    .withMessage('Invalid image URL'),

  validate,
];

/**
 * Service update validation
 */
exports.updateServiceValidation = [
  param('id').isUUID().withMessage('Invalid service ID format'),

  body('name')
    .optional()
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage('Service name must be between 3 and 100 characters'),

  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Description must be at most 1000 characters'),

  body('category')
    .optional()
    .isIn(VALID_CATEGORIES)
    .withMessage('Invalid service category'),

  body('basePrice')
    .optional()
    .isFloat({ min: 0, max: 100000 })
    .withMessage('Base price must be between 0 and 100,000'),

  body('duration')
    .optional()
    .isInt({ min: 1, max: 1440 })
    .withMessage('Duration must be between 1 and 1440 minutes (24 hours)'),

  body('requiresInspection')
    .optional()
    .isBoolean()
    .withMessage('requiresInspection must be a boolean'),

  body('warrantyDuration')
    .optional()
    .isInt({ min: 1, max: 3650 })
    .withMessage('Warranty duration must be between 1 and 3650 days (10 years)'),

  body('imageUrl')
    .optional()
    .trim()
    .isURL()
    .withMessage('Invalid image URL'),

  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive must be a boolean'),

  validate,
];

/**
 * Service ID param validation
 */
exports.serviceIdValidation = [
  param('id').isUUID().withMessage('Invalid service ID format'),
  validate,
];

/**
 * Category param validation
 */
exports.categoryValidation = [
  param('category').isIn(VALID_CATEGORIES).withMessage('Invalid service category'),
  validate,
];

/**
 * Get services query validation
 */
exports.getServicesQueryValidation = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),

  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),

  query('category')
    .optional()
    .isIn(VALID_CATEGORIES)
    .withMessage('Invalid service category'),

  query('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive must be a boolean'),

  query('minPrice')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('minPrice must be a positive number'),

  query('maxPrice')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('maxPrice must be a positive number'),

  query('search')
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Search query must be between 1 and 100 characters'),

  query('orderBy')
    .optional()
    .isIn(['price', 'popularity', 'newest'])
    .withMessage('Invalid orderBy value'),

  validate,
];

/**
 * Search query validation
 */
exports.searchQueryValidation = [
  query('q')
    .notEmpty()
    .withMessage('Search query is required')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Search query must be between 1 and 100 characters'),

  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),

  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),

  validate,
];

/**
 * Service package creation validation
 */
exports.createPackageValidation = [
  body('name')
    .notEmpty()
    .withMessage('Package name is required')
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage('Package name must be between 3 and 100 characters'),

  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Description must be at most 1000 characters'),

  body('totalPrice')
    .notEmpty()
    .withMessage('Total price is required')
    .isFloat({ min: 0, max: 100000 })
    .withMessage('Total price must be between 0 and 100,000'),

  body('discountPercent')
    .optional()
    .isFloat({ min: 0, max: 100 })
    .withMessage('Discount percent must be between 0 and 100'),

  body('validFrom')
    .optional()
    .isISO8601()
    .withMessage('Invalid valid from date format'),

  body('validUntil')
    .optional()
    .isISO8601()
    .withMessage('Invalid valid until date format'),

  body('imageUrl')
    .optional()
    .trim()
    .isURL()
    .withMessage('Invalid image URL'),

  body('services')
    .notEmpty()
    .withMessage('Services array is required')
    .isArray({ min: 1 })
    .withMessage('Package must include at least one service'),

  body('services.*.serviceId')
    .notEmpty()
    .withMessage('Service ID is required')
    .isUUID()
    .withMessage('Invalid service ID format'),

  body('services.*.quantity')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Quantity must be between 1 and 100'),

  body('services.*.customPrice')
    .optional()
    .isFloat({ min: 0, max: 100000 })
    .withMessage('Custom price must be between 0 and 100,000'),

  body('services.*.isOptional')
    .optional()
    .isBoolean()
    .withMessage('isOptional must be a boolean'),

  validate,
];

/**
 * Service package update validation
 */
exports.updatePackageValidation = [
  param('id').isUUID().withMessage('Invalid package ID format'),

  body('name')
    .optional()
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage('Package name must be between 3 and 100 characters'),

  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Description must be at most 1000 characters'),

  body('totalPrice')
    .optional()
    .isFloat({ min: 0, max: 100000 })
    .withMessage('Total price must be between 0 and 100,000'),

  body('discountPercent')
    .optional()
    .isFloat({ min: 0, max: 100 })
    .withMessage('Discount percent must be between 0 and 100'),

  body('validFrom')
    .optional()
    .isISO8601()
    .withMessage('Invalid valid from date format'),

  body('validUntil')
    .optional()
    .isISO8601()
    .withMessage('Invalid valid until date format'),

  body('imageUrl')
    .optional()
    .trim()
    .isURL()
    .withMessage('Invalid image URL'),

  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive must be a boolean'),

  validate,
];

/**
 * Package ID param validation
 */
exports.packageIdValidation = [
  param('id').isUUID().withMessage('Invalid package ID format'),
  validate,
];

/**
 * Get packages query validation
 */
exports.getPackagesQueryValidation = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),

  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),

  query('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive must be a boolean'),

  query('validOnly')
    .optional()
    .isBoolean()
    .withMessage('validOnly must be a boolean'),

  validate,
];
