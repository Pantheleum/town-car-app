/**
 * User Controller
 * Handles HTTP requests for user management
 */

const userService = require('../services/users/userService');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');

/**
 * Get current user's profile
 * @route GET /api/users/profile
 * @access Private
 */
exports.getProfile = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const profile = await userService.getProfile(userId);

  res.status(200).json({
    success: true,
    data: profile,
  });
});

/**
 * Update current user's profile
 * @route PUT /api/users/profile
 * @access Private
 */
exports.updateProfile = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const updateData = req.body;

  const updatedProfile = await userService.updateProfile(userId, updateData);

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully',
    data: updatedProfile,
  });
});

/**
 * Upload profile image
 * @route POST /api/users/profile/image
 * @access Private
 */
exports.uploadProfileImage = asyncHandler(async (req, res) => {
  const userId = req.user.id;

  if (!req.file) {
    throw new AppError('Please upload an image file', 400);
  }

  const result = await userService.uploadProfileImage(userId, req.file);

  res.status(200).json({
    success: true,
    message: 'Profile image uploaded successfully',
    data: result,
  });
});

/**
 * Get all users (Admin)
 * @route GET /api/users
 * @access Private/Admin
 */
exports.getAllUsers = asyncHandler(async (req, res) => {
  const filters = {
    page: req.query.page,
    limit: req.query.limit,
    role: req.query.role,
    isActive: req.query.isActive,
    search: req.query.search,
    sortBy: req.query.sortBy,
    sortOrder: req.query.sortOrder,
  };

  const result = await userService.getAllUsers(filters);

  res.status(200).json({
    success: true,
    data: result.users,
    pagination: result.pagination,
  });
});

/**
 * Get user by ID (Admin)
 * @route GET /api/users/:id
 * @access Private/Admin
 */
exports.getUserById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const user = await userService.getUserById(id);

  res.status(200).json({
    success: true,
    data: user,
  });
});

/**
 * Update user status (Admin)
 * @route PUT /api/users/:id/status
 * @access Private/Admin
 */
exports.updateUserStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status, reason } = req.body;

  if (!status) {
    throw new AppError('Status is required', 400);
  }

  const updatedUser = await userService.updateUserStatus(id, status, reason);

  res.status(200).json({
    success: true,
    message: 'User status updated successfully',
    data: updatedUser,
  });
});

/**
 * Delete user (Admin)
 * @route DELETE /api/users/:id
 * @access Private/Admin
 */
exports.deleteUser = asyncHandler(async (req, res) => {
  const { id } = req.params;

  // Prevent users from deleting themselves
  if (id === req.user.id) {
    throw new AppError('You cannot delete your own account', 400);
  }

  const result = await userService.deleteUser(id);

  res.status(200).json({
    success: true,
    message: 'User deleted successfully',
    data: result,
  });
});

/**
 * Get user statistics (Admin)
 * @route GET /api/users/stats
 * @access Private/Admin
 */
exports.getUserStats = asyncHandler(async (req, res) => {
  const stats = await userService.getUserStats();

  res.status(200).json({
    success: true,
    data: stats,
  });
});
