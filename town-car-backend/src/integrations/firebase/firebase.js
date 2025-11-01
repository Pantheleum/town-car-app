/**
 * Firebase Admin SDK Configuration
 *
 * Initializes Firebase Admin SDK for server-side Firebase operations
 * including Cloud Messaging, Authentication, and Storage.
 */

const admin = require('firebase-admin');
const logger = require('../../config/logger');
const fs = require('fs');
const path = require('path');

class FirebaseAdmin {
  constructor() {
    this.admin = null;
    this.initialized = false;
    this.initialize();
  }

  /**
   * Initialize Firebase Admin SDK
   */
  initialize() {
    try {
      if (this.initialized) {
        logger.warn('Firebase Admin SDK already initialized');
        return;
      }

      // Check for service account configuration
      const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH;

      if (!serviceAccountPath) {
        logger.warn('FIREBASE_SERVICE_ACCOUNT_PATH not configured. Firebase features will be disabled.');
        return;
      }

      // Check if service account file exists
      const fullPath = path.resolve(process.cwd(), serviceAccountPath);
      if (!fs.existsSync(fullPath)) {
        logger.warn(`Firebase service account file not found at: ${fullPath}`);
        return;
      }

      // Load service account
      const serviceAccount = require(fullPath);

      // Initialize Firebase Admin
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
        databaseURL: process.env.FIREBASE_DATABASE_URL,
        storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
      });

      this.admin = admin;
      this.initialized = true;

      logger.info('Firebase Admin SDK initialized successfully', {
        projectId: serviceAccount.project_id,
      });
    } catch (error) {
      logger.error('Failed to initialize Firebase Admin SDK:', error);
      // Don't throw error - allow app to run without Firebase
      this.initialized = false;
    }
  }

  /**
   * Get Firebase Admin instance
   * @returns {admin} Firebase Admin instance
   */
  getAdmin() {
    if (!this.initialized) {
      throw new Error('Firebase Admin SDK is not initialized');
    }
    return this.admin;
  }

  /**
   * Get Firestore instance
   * @returns {admin.firestore.Firestore}
   */
  getFirestore() {
    if (!this.initialized) {
      throw new Error('Firebase Admin SDK is not initialized');
    }
    return this.admin.firestore();
  }

  /**
   * Get Firebase Auth instance
   * @returns {admin.auth.Auth}
   */
  getAuth() {
    if (!this.initialized) {
      throw new Error('Firebase Admin SDK is not initialized');
    }
    return this.admin.auth();
  }

  /**
   * Get Firebase Messaging instance
   * @returns {admin.messaging.Messaging}
   */
  getMessaging() {
    if (!this.initialized) {
      throw new Error('Firebase Admin SDK is not initialized');
    }
    return this.admin.messaging();
  }

  /**
   * Get Firebase Storage instance
   * @returns {admin.storage.Storage}
   */
  getStorage() {
    if (!this.initialized) {
      throw new Error('Firebase Admin SDK is not initialized');
    }
    return this.admin.storage();
  }

  /**
   * Check if Firebase is initialized
   * @returns {boolean}
   */
  isInitialized() {
    return this.initialized;
  }

  /**
   * Verify Firebase ID token
   * @param {string} idToken - Firebase ID token
   * @returns {Promise<admin.auth.DecodedIdToken>}
   */
  async verifyIdToken(idToken) {
    try {
      if (!this.initialized) {
        throw new Error('Firebase Admin SDK is not initialized');
      }

      const decodedToken = await this.admin.auth().verifyIdToken(idToken);
      return decodedToken;
    } catch (error) {
      logger.error('Error verifying Firebase ID token:', error);
      throw error;
    }
  }

  /**
   * Create custom token for user
   * @param {string} uid - User ID
   * @param {Object} additionalClaims - Additional claims (optional)
   * @returns {Promise<string>}
   */
  async createCustomToken(uid, additionalClaims = {}) {
    try {
      if (!this.initialized) {
        throw new Error('Firebase Admin SDK is not initialized');
      }

      const customToken = await this.admin.auth().createCustomToken(uid, additionalClaims);
      return customToken;
    } catch (error) {
      logger.error('Error creating custom token:', error);
      throw error;
    }
  }
}

// Export singleton instance
module.exports = new FirebaseAdmin();
