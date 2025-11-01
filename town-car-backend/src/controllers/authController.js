const authService = require('../services/auth/authService');
const ApiResponse = require('../utils/response');
const asyncHandler = require('../utils/asyncHandler');

/**
 * @desc    Register new user
 * @route   POST /api/v1/auth/register
 * @access  Public
 */
exports.register = asyncHandler(async (req, res) => {
  const result = await authService.register(req.body);

  return ApiResponse.created(
    res,
    result,
    'User registered successfully'
  );
});

/**
 * @desc    Login user
 * @route   POST /api/v1/auth/login
 * @access  Public
 */
exports.login = asyncHandler(async (req, res) => {
  const { emailOrPhone, password } = req.body;

  const result = await authService.login(emailOrPhone, password);

  return ApiResponse.success(
    res,
    result,
    'Login successful'
  );
});

/**
 * @desc    Refresh access token
 * @route   POST /api/v1/auth/refresh-token
 * @access  Public
 */
exports.refreshToken = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;

  const result = await authService.refreshAccessToken(refreshToken);

  return ApiResponse.success(
    res,
    result,
    'Token refreshed successfully'
  );
});

/**
 * @desc    Logout user (invalidate refresh token)
 * @route   POST /api/v1/auth/logout
 * @access  Private
 */
exports.logout = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;

  await authService.logout(refreshToken);

  return ApiResponse.success(
    res,
    null,
    'Logged out successfully'
  );
});

/**
 * @desc    Logout from all devices
 * @route   POST /api/v1/auth/logout-all
 * @access  Private
 */
exports.logoutAll = asyncHandler(async (req, res) => {
  await authService.logoutAll(req.user.id);

  return ApiResponse.success(
    res,
    null,
    'Logged out from all devices'
  );
});

/**
 * @desc    Get current user profile
 * @route   GET /api/v1/auth/me
 * @access  Private
 */
exports.getMe = asyncHandler(async (req, res) => {
  return ApiResponse.success(
    res,
    { user: req.user },
    'User profile retrieved successfully'
  );
});

/**
 * @desc    Change password
 * @route   PUT /api/v1/auth/change-password
 * @access  Private
 */
exports.changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  await authService.changePassword(req.user.id, currentPassword, newPassword);

  return ApiResponse.success(
    res,
    null,
    'Password changed successfully. Please login again.'
  );
});

/**
 * @desc    Request password reset
 * @route   POST /api/v1/auth/forgot-password
 * @access  Public
 */
exports.requestPasswordReset = asyncHandler(async (req, res) => {
  const { emailOrPhone } = req.body;

  await authService.requestPasswordReset(emailOrPhone);

  return ApiResponse.success(
    res,
    null,
    'If an account exists, a reset code has been sent'
  );
});

/**
 * @desc    Reset password with code
 * @route   POST /api/v1/auth/reset-password
 * @access  Public
 */
exports.resetPassword = asyncHandler(async (req, res) => {
  const { emailOrPhone, resetCode, newPassword } = req.body;

  await authService.resetPassword(emailOrPhone, resetCode, newPassword);

  return ApiResponse.success(
    res,
    null,
    'Password reset successfully. Please login with your new password.'
  );
});

/**
 * @desc    Update FCM token for push notifications
 * @route   POST /api/v1/auth/fcm-token
 * @access  Private
 */
exports.updateFCMToken = asyncHandler(async (req, res) => {
  const { fcmToken } = req.body;

  await authService.updateFCMToken(req.user.id, fcmToken);

  return ApiResponse.success(
    res,
    null,
    'FCM token updated successfully'
  );
});

/**
 * @desc    Remove FCM token
 * @route   DELETE /api/v1/auth/fcm-token
 * @access  Private
 */
exports.removeFCMToken = asyncHandler(async (req, res) => {
  const { fcmToken } = req.body;

  await authService.removeFCMToken(req.user.id, fcmToken);

  return ApiResponse.success(
    res,
    null,
    'FCM token removed successfully'
  );
});
