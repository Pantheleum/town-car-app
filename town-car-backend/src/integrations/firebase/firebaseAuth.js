/**
 * Firebase Authentication Service
 *
 * Handles Firebase Authentication operations for user management.
 * Can be used as alternative or supplementary to JWT authentication.
 */

const firebaseAdmin = require('./firebase');
const logger = require('../../config/logger');

class FirebaseAuthService {
  /**
   * Verify Firebase ID token
   * @param {string} idToken - Firebase ID token from client
   * @returns {Promise<Object>} Decoded token with user info
   */
  async verifyIdToken(idToken) {
    try {
      if (!firebaseAdmin.isInitialized()) {
        throw new Error('Firebase not initialized');
      }

      const decodedToken = await firebaseAdmin.verifyIdToken(idToken);

      logger.info('Firebase ID token verified', {
        uid: decodedToken.uid,
        email: decodedToken.email,
      });

      return {
        uid: decodedToken.uid,
        email: decodedToken.email,
        emailVerified: decodedToken.email_verified,
        phoneNumber: decodedToken.phone_number,
        name: decodedToken.name,
        picture: decodedToken.picture,
      };
    } catch (error) {
      logger.error('Error verifying Firebase ID token:', error);
      throw new Error('Invalid or expired token');
    }
  }

  /**
   * Get user by email
   * @param {string} email - User email
   * @returns {Promise<Object>} User record
   */
  async getUserByEmail(email) {
    try {
      if (!firebaseAdmin.isInitialized()) {
        throw new Error('Firebase not initialized');
      }

      const auth = firebaseAdmin.getAuth();
      const userRecord = await auth.getUserByEmail(email);

      return {
        uid: userRecord.uid,
        email: userRecord.email,
        emailVerified: userRecord.emailVerified,
        phoneNumber: userRecord.phoneNumber,
        displayName: userRecord.displayName,
        photoURL: userRecord.photoURL,
        disabled: userRecord.disabled,
        metadata: {
          createdAt: userRecord.metadata.creationTime,
          lastSignIn: userRecord.metadata.lastSignInTime,
        },
      };
    } catch (error) {
      logger.error('Error getting user by email:', error);
      throw error;
    }
  }

  /**
   * Get user by UID
   * @param {string} uid - Firebase user ID
   * @returns {Promise<Object>} User record
   */
  async getUserByUid(uid) {
    try {
      if (!firebaseAdmin.isInitialized()) {
        throw new Error('Firebase not initialized');
      }

      const auth = firebaseAdmin.getAuth();
      const userRecord = await auth.getUser(uid);

      return {
        uid: userRecord.uid,
        email: userRecord.email,
        emailVerified: userRecord.emailVerified,
        phoneNumber: userRecord.phoneNumber,
        displayName: userRecord.displayName,
        photoURL: userRecord.photoURL,
        disabled: userRecord.disabled,
      };
    } catch (error) {
      logger.error('Error getting user by UID:', error);
      throw error;
    }
  }

  /**
   * Create new Firebase user
   * @param {Object} userData - User data
   * @param {string} userData.email - User email
   * @param {string} userData.password - User password
   * @param {string} userData.displayName - Display name
   * @param {string} userData.phoneNumber - Phone number (optional)
   * @returns {Promise<Object>} Created user record
   */
  async createUser({ email, password, displayName, phoneNumber = null }) {
    try {
      if (!firebaseAdmin.isInitialized()) {
        throw new Error('Firebase not initialized');
      }

      const auth = firebaseAdmin.getAuth();

      const userRecord = await auth.createUser({
        email,
        password,
        displayName,
        phoneNumber,
        emailVerified: false,
      });

      logger.info('Firebase user created', { uid: userRecord.uid, email });

      return {
        uid: userRecord.uid,
        email: userRecord.email,
        displayName: userRecord.displayName,
      };
    } catch (error) {
      logger.error('Error creating Firebase user:', error);
      throw error;
    }
  }

  /**
   * Update Firebase user
   * @param {string} uid - Firebase user ID
   * @param {Object} updates - Fields to update
   * @returns {Promise<Object>} Updated user record
   */
  async updateUser(uid, updates) {
    try {
      if (!firebaseAdmin.isInitialized()) {
        throw new Error('Firebase not initialized');
      }

      const auth = firebaseAdmin.getAuth();
      const userRecord = await auth.updateUser(uid, updates);

      logger.info('Firebase user updated', { uid });

      return {
        uid: userRecord.uid,
        email: userRecord.email,
        displayName: userRecord.displayName,
      };
    } catch (error) {
      logger.error('Error updating Firebase user:', error);
      throw error;
    }
  }

  /**
   * Delete Firebase user
   * @param {string} uid - Firebase user ID
   * @returns {Promise<void>}
   */
  async deleteUser(uid) {
    try {
      if (!firebaseAdmin.isInitialized()) {
        throw new Error('Firebase not initialized');
      }

      const auth = firebaseAdmin.getAuth();
      await auth.deleteUser(uid);

      logger.info('Firebase user deleted', { uid });
    } catch (error) {
      logger.error('Error deleting Firebase user:', error);
      throw error;
    }
  }

  /**
   * Set custom user claims (for role-based access)
   * @param {string} uid - Firebase user ID
   * @param {Object} customClaims - Custom claims object
   * @returns {Promise<void>}
   */
  async setCustomUserClaims(uid, customClaims) {
    try {
      if (!firebaseAdmin.isInitialized()) {
        throw new Error('Firebase not initialized');
      }

      const auth = firebaseAdmin.getAuth();
      await auth.setCustomUserClaims(uid, customClaims);

      logger.info('Custom user claims set', { uid, claims: customClaims });
    } catch (error) {
      logger.error('Error setting custom user claims:', error);
      throw error;
    }
  }

  /**
   * Generate email verification link
   * @param {string} email - User email
   * @returns {Promise<string>} Verification link
   */
  async generateEmailVerificationLink(email) {
    try {
      if (!firebaseAdmin.isInitialized()) {
        throw new Error('Firebase not initialized');
      }

      const auth = firebaseAdmin.getAuth();
      const actionCodeSettings = {
        url: `${process.env.FRONTEND_URL}/verify-email`,
        handleCodeInApp: true,
      };

      const link = await auth.generateEmailVerificationLink(email, actionCodeSettings);

      logger.info('Email verification link generated', { email });

      return link;
    } catch (error) {
      logger.error('Error generating email verification link:', error);
      throw error;
    }
  }

  /**
   * Generate password reset link
   * @param {string} email - User email
   * @returns {Promise<string>} Password reset link
   */
  async generatePasswordResetLink(email) {
    try {
      if (!firebaseAdmin.isInitialized()) {
        throw new Error('Firebase not initialized');
      }

      const auth = firebaseAdmin.getAuth();
      const actionCodeSettings = {
        url: `${process.env.FRONTEND_URL}/reset-password`,
        handleCodeInApp: false,
      };

      const link = await auth.generatePasswordResetLink(email, actionCodeSettings);

      logger.info('Password reset link generated', { email });

      return link;
    } catch (error) {
      logger.error('Error generating password reset link:', error);
      throw error;
    }
  }

  /**
   * Create custom token for user authentication
   * @param {string} uid - User ID
   * @param {Object} additionalClaims - Additional claims (optional)
   * @returns {Promise<string>} Custom token
   */
  async createCustomToken(uid, additionalClaims = {}) {
    try {
      if (!firebaseAdmin.isInitialized()) {
        throw new Error('Firebase not initialized');
      }

      const customToken = await firebaseAdmin.createCustomToken(uid, additionalClaims);

      logger.info('Custom token created', { uid });

      return customToken;
    } catch (error) {
      logger.error('Error creating custom token:', error);
      throw error;
    }
  }

  /**
   * Revoke refresh tokens for user (force sign out)
   * @param {string} uid - Firebase user ID
   * @returns {Promise<void>}
   */
  async revokeRefreshTokens(uid) {
    try {
      if (!firebaseAdmin.isInitialized()) {
        throw new Error('Firebase not initialized');
      }

      const auth = firebaseAdmin.getAuth();
      await auth.revokeRefreshTokens(uid);

      logger.info('Refresh tokens revoked for user', { uid });
    } catch (error) {
      logger.error('Error revoking refresh tokens:', error);
      throw error;
    }
  }

  /**
   * List all users (paginated)
   * @param {number} maxResults - Maximum results per page
   * @param {string} pageToken - Page token for pagination
   * @returns {Promise<Object>} User list with page token
   */
  async listUsers(maxResults = 1000, pageToken = null) {
    try {
      if (!firebaseAdmin.isInitialized()) {
        throw new Error('Firebase not initialized');
      }

      const auth = firebaseAdmin.getAuth();
      const listUsersResult = await auth.listUsers(maxResults, pageToken);

      const users = listUsersResult.users.map(userRecord => ({
        uid: userRecord.uid,
        email: userRecord.email,
        displayName: userRecord.displayName,
        emailVerified: userRecord.emailVerified,
        disabled: userRecord.disabled,
      }));

      return {
        users,
        pageToken: listUsersResult.pageToken,
      };
    } catch (error) {
      logger.error('Error listing users:', error);
      throw error;
    }
  }
}

module.exports = new FirebaseAuthService();
