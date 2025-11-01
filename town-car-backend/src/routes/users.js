const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { validate, validateQuery, validateParams } = require('../middleware/validate');
const { uploadProfileImage, handleMulterError } = require('../middleware/upload');
const {
  getProfile,
  updateProfile,
  uploadProfileImage: uploadImage,
  getAllUsers,
  getUserById,
  updateUserStatus,
  deleteUser,
  getUserStats,
} = require('../controllers/userController');
const {
  updateProfileSchema,
  updateStatusSchema,
  getAllUsersQuerySchema,
  idParamSchema,
} = require('../validators/userValidator');

/**
 * User Management Routes
 */

// Customer routes
router.get('/profile', protect, getProfile);
router.put('/profile', protect, validate(updateProfileSchema), updateProfile);
router.post(
  '/profile/image',
  protect,
  uploadProfileImage.single('image'),
  handleMulterError,
  uploadImage
);

// Admin routes - stats should come before :id route
router.get('/stats', protect, authorize('ADMIN', 'MANAGER'), getUserStats);

router.get(
  '/',
  protect,
  authorize('ADMIN', 'MANAGER'),
  validateQuery(getAllUsersQuerySchema),
  getAllUsers
);

router.get(
  '/:id',
  protect,
  authorize('ADMIN', 'MANAGER'),
  validateParams(idParamSchema),
  getUserById
);

router.put(
  '/:id/status',
  protect,
  authorize('ADMIN', 'MANAGER'),
  validateParams(idParamSchema),
  validate(updateStatusSchema),
  updateUserStatus
);

router.delete(
  '/:id',
  protect,
  authorize('ADMIN'),
  validateParams(idParamSchema),
  deleteUser
);

module.exports = router;
