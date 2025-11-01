const logger = require('../config/logger');
const ApiResponse = require('../utils/response');

/**
 * Global Error Handler Middleware
 */
const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;
  error.statusCode = err.statusCode || 500;

  // Log error
  logger.error('Error:', {
    message: err.message,
    stack: err.stack,
    statusCode: error.statusCode,
    path: req.path,
    method: req.method,
  });

  // Prisma errors
  if (err.name === 'PrismaClientKnownRequestError') {
    switch (err.code) {
      case 'P2002':
        // Unique constraint violation
        const field = err.meta?.target?.[0] || 'field';
        error.message = `A record with this ${field} already exists`;
        error.statusCode = 409;
        break;
      case 'P2025':
        // Record not found
        error.message = 'Record not found';
        error.statusCode = 404;
        break;
      case 'P2003':
        // Foreign key constraint violation
        error.message = 'Invalid reference to related record';
        error.statusCode = 400;
        break;
      default:
        error.message = 'Database operation failed';
        error.statusCode = 400;
    }
  }

  // Prisma validation errors
  if (err.name === 'PrismaClientValidationError') {
    error.message = 'Invalid data provided';
    error.statusCode = 400;
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    error.message = 'Invalid token';
    error.statusCode = 401;
  }

  if (err.name === 'TokenExpiredError') {
    error.message = 'Token expired';
    error.statusCode = 401;
  }

  // Mongoose/Validation errors (if using Joi)
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((e) => e.message);
    error.message = 'Validation failed';
    error.statusCode = 400;
    error.errors = errors;
  }

  // Multer errors (file upload)
  if (err.name === 'MulterError') {
    if (err.code === 'LIMIT_FILE_SIZE') {
      error.message = 'File size too large';
    } else if (err.code === 'LIMIT_FILE_COUNT') {
      error.message = 'Too many files';
    } else {
      error.message = 'File upload error';
    }
    error.statusCode = 400;
  }

  // Send error response
  return ApiResponse.error(
    res,
    error.message,
    error.statusCode,
    error.errors || null
  );
};

/**
 * 404 Not Found Handler
 */
const notFound = (req, res, next) => {
  const message = `Route not found: ${req.method} ${req.originalUrl}`;
  logger.warn(message);
  return ApiResponse.notFound(res, message);
};

module.exports = {
  errorHandler,
  notFound,
};
