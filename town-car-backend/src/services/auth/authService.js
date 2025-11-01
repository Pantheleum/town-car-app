const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { prisma } = require('../../config/database');
const AppError = require('../../utils/AppError');

class AuthService {
  /**
   * Generate JWT access token
   * @param {string} userId - User ID
   * @returns {string} JWT token
   */
  generateAccessToken(userId) {
    return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRE || '7d',
    });
  }

  /**
   * Generate JWT refresh token
   * @param {string} userId - User ID
   * @returns {string} Refresh token
   */
  generateRefreshToken(userId) {
    return jwt.sign({ id: userId }, process.env.JWT_REFRESH_SECRET, {
      expiresIn: process.env.JWT_REFRESH_EXPIRE || '30d',
    });
  }

  /**
   * Register new user
   * @param {Object} userData - User registration data
   * @returns {Object} User and tokens
   */
  async register(userData) {
    const { email, phoneNumber, password, firstName, lastName, role = 'CUSTOMER' } = userData;

    // Check if user already exists
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ email }, { phoneNumber }],
      },
    });

    if (existingUser) {
      if (existingUser.email === email) {
        throw new AppError('Email already registered', 409);
      }
      if (existingUser.phoneNumber === phoneNumber) {
        throw new AppError('Phone number already registered', 409);
      }
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(
      password,
      parseInt(process.env.BCRYPT_ROUNDS) || 10
    );

    // Create user
    const user = await prisma.user.create({
      data: {
        email,
        phoneNumber,
        password: hashedPassword,
        firstName,
        lastName,
        role,
      },
      select: {
        id: true,
        email: true,
        phoneNumber: true,
        firstName: true,
        lastName: true,
        role: true,
        status: true,
        profileImage: true,
        createdAt: true,
      },
    });

    // Generate tokens
    const accessToken = this.generateAccessToken(user.id);
    const refreshToken = this.generateRefreshToken(user.id);

    // Save refresh token to database
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30); // 30 days

    await prisma.refreshToken.create({
      data: {
        token: refreshToken,
        userId: user.id,
        expiresAt,
      },
    });

    return {
      user,
      accessToken,
      refreshToken,
    };
  }

  /**
   * Login user
   * @param {string} emailOrPhone - Email or phone number
   * @param {string} password - Password
   * @returns {Object} User and tokens
   */
  async login(emailOrPhone, password) {
    // Find user by email or phone
    const user = await prisma.user.findFirst({
      where: {
        OR: [{ email: emailOrPhone }, { phoneNumber: emailOrPhone }],
      },
    });

    if (!user) {
      throw new AppError('Invalid credentials', 401);
    }

    // Check if account is active
    if (user.status !== 'ACTIVE') {
      throw new AppError('Your account has been suspended. Please contact support.', 403);
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      throw new AppError('Invalid credentials', 401);
    }

    // Update last login
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLogin: new Date() },
    });

    // Generate tokens
    const accessToken = this.generateAccessToken(user.id);
    const refreshToken = this.generateRefreshToken(user.id);

    // Save refresh token
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30);

    await prisma.refreshToken.create({
      data: {
        token: refreshToken,
        userId: user.id,
        expiresAt,
      },
    });

    // Remove password from response
    const { password: _, ...userWithoutPassword } = user;

    return {
      user: userWithoutPassword,
      accessToken,
      refreshToken,
    };
  }

  /**
   * Refresh access token
   * @param {string} refreshToken - Refresh token
   * @returns {Object} New access token
   */
  async refreshAccessToken(refreshToken) {
    if (!refreshToken) {
      throw new AppError('Refresh token is required', 400);
    }

    // Verify refresh token
    let decoded;
    try {
      decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    } catch (error) {
      throw new AppError('Invalid or expired refresh token', 401);
    }

    // Check if refresh token exists in database
    const storedToken = await prisma.refreshToken.findUnique({
      where: { token: refreshToken },
      include: { user: true },
    });

    if (!storedToken) {
      throw new AppError('Invalid refresh token', 401);
    }

    // Check if token is expired
    if (new Date() > storedToken.expiresAt) {
      // Delete expired token
      await prisma.refreshToken.delete({
        where: { token: refreshToken },
      });
      throw new AppError('Refresh token expired', 401);
    }

    // Check if user is active
    if (storedToken.user.status !== 'ACTIVE') {
      throw new AppError('Account suspended', 403);
    }

    // Generate new access token
    const accessToken = this.generateAccessToken(decoded.id);

    return {
      accessToken,
    };
  }

  /**
   * Logout user (invalidate refresh token)
   * @param {string} refreshToken - Refresh token to invalidate
   */
  async logout(refreshToken) {
    if (!refreshToken) {
      throw new AppError('Refresh token is required', 400);
    }

    // Delete refresh token from database
    const result = await prisma.refreshToken.deleteMany({
      where: { token: refreshToken },
    });

    if (result.count === 0) {
      throw new AppError('Refresh token not found', 404);
    }

    return { message: 'Logged out successfully' };
  }

  /**
   * Logout from all devices (invalidate all refresh tokens)
   * @param {string} userId - User ID
   */
  async logoutAll(userId) {
    await prisma.refreshToken.deleteMany({
      where: { userId },
    });

    return { message: 'Logged out from all devices' };
  }

  /**
   * Change password
   * @param {string} userId - User ID
   * @param {string} currentPassword - Current password
   * @param {string} newPassword - New password
   */
  async changePassword(userId, currentPassword, newPassword) {
    // Get user
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new AppError('User not found', 404);
    }

    // Verify current password
    const isPasswordValid = await bcrypt.compare(currentPassword, user.password);

    if (!isPasswordValid) {
      throw new AppError('Current password is incorrect', 401);
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(
      newPassword,
      parseInt(process.env.BCRYPT_ROUNDS) || 10
    );

    // Update password
    await prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword },
    });

    // Invalidate all refresh tokens (force re-login on all devices)
    await prisma.refreshToken.deleteMany({
      where: { userId },
    });

    return { message: 'Password changed successfully' };
  }

  /**
   * Request password reset (send reset code via SMS/Email)
   * @param {string} emailOrPhone - Email or phone number
   */
  async requestPasswordReset(emailOrPhone) {
    // Find user
    const user = await prisma.user.findFirst({
      where: {
        OR: [{ email: emailOrPhone }, { phoneNumber: emailOrPhone }],
      },
    });

    if (!user) {
      // Don't reveal if user exists
      return { message: 'If an account exists, a reset code has been sent' };
    }

    // Generate 6-digit reset code
    const resetCode = Math.floor(100000 + Math.random() * 900000).toString();

    // TODO: Store reset code in database with expiration (consider adding a PasswordReset model)
    // TODO: Send reset code via SMS/Email using Twilio/SendGrid

    // For now, just return success
    // In production, you would send the code via SMS or email
    console.log(`Password reset code for ${emailOrPhone}: ${resetCode}`);

    return { message: 'If an account exists, a reset code has been sent' };
  }

  /**
   * Reset password with code
   * @param {string} emailOrPhone - Email or phone number
   * @param {string} resetCode - Reset code
   * @param {string} newPassword - New password
   */
  async resetPassword(emailOrPhone, resetCode, newPassword) {
    // TODO: Verify reset code from database
    // For now, this is a placeholder

    // Find user
    const user = await prisma.user.findFirst({
      where: {
        OR: [{ email: emailOrPhone }, { phoneNumber: emailOrPhone }],
      },
    });

    if (!user) {
      throw new AppError('Invalid reset code', 400);
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(
      newPassword,
      parseInt(process.env.BCRYPT_ROUNDS) || 10
    );

    // Update password
    await prisma.user.update({
      where: { id: user.id },
      data: { password: hashedPassword },
    });

    // Invalidate all refresh tokens
    await prisma.refreshToken.deleteMany({
      where: { userId: user.id },
    });

    return { message: 'Password reset successfully' };
  }

  /**
   * Update FCM token for push notifications
   * @param {string} userId - User ID
   * @param {string} fcmToken - FCM token
   */
  async updateFCMToken(userId, fcmToken) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new AppError('User not found', 404);
    }

    // Add token to array if not already present
    const fcmTokens = user.fcmTokens || [];
    if (!fcmTokens.includes(fcmToken)) {
      fcmTokens.push(fcmToken);
    }

    await prisma.user.update({
      where: { id: userId },
      data: { fcmTokens },
    });

    return { message: 'FCM token updated successfully' };
  }

  /**
   * Remove FCM token
   * @param {string} userId - User ID
   * @param {string} fcmToken - FCM token to remove
   */
  async removeFCMToken(userId, fcmToken) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new AppError('User not found', 404);
    }

    // Remove token from array
    const fcmTokens = (user.fcmTokens || []).filter((token) => token !== fcmToken);

    await prisma.user.update({
      where: { id: userId },
      data: { fcmTokens },
    });

    return { message: 'FCM token removed successfully' };
  }
}

module.exports = new AuthService();
