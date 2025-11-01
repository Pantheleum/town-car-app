const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { authLimiter, passwordResetLimiter } = require('../middleware/rateLimiter');
const {
  registerSchema,
  loginSchema,
  refreshTokenSchema,
  changePasswordSchema,
  requestPasswordResetSchema,
  resetPasswordSchema,
  fcmTokenSchema,
} = require('../validators/authValidator');

// Public routes
router.post('/register', authLimiter, validate(registerSchema), authController.register);
router.post('/login', authLimiter, validate(loginSchema), authController.login);
router.post('/refresh-token', validate(refreshTokenSchema), authController.refreshToken);
router.post('/forgot-password', passwordResetLimiter, validate(requestPasswordResetSchema), authController.requestPasswordReset);
router.post('/reset-password', passwordResetLimiter, validate(resetPasswordSchema), authController.resetPassword);

// Protected routes
router.get('/me', protect, authController.getMe);
router.post('/logout', protect, validate(refreshTokenSchema), authController.logout);
router.post('/logout-all', protect, authController.logoutAll);
router.put('/change-password', protect, validate(changePasswordSchema), authController.changePassword);
router.post('/fcm-token', protect, validate(fcmTokenSchema), authController.updateFCMToken);
router.delete('/fcm-token', protect, validate(fcmTokenSchema), authController.removeFCMToken);

module.exports = router;
