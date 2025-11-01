/**
 * Firebase Cloud Storage Service
 *
 * Handles file upload, download, and management using Firebase Cloud Storage.
 */

const firebaseAdmin = require('./firebase');
const logger = require('../../config/logger');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

class FirebaseStorageService {
  constructor() {
    this.bucket = null;
    this.initialize();
  }

  /**
   * Initialize Firebase Storage bucket
   */
  initialize() {
    try {
      if (!firebaseAdmin.isInitialized()) {
        logger.warn('Firebase not initialized. Storage features disabled.');
        return;
      }

      const storage = firebaseAdmin.getStorage();
      this.bucket = storage.bucket();

      logger.info('Firebase Storage initialized');
    } catch (error) {
      logger.error('Error initializing Firebase Storage:', error);
    }
  }

  /**
   * Upload file to Firebase Storage
   * @param {Buffer|string} file - File buffer or local file path
   * @param {string} destination - Destination path in storage
   * @param {Object} metadata - File metadata
   * @returns {Promise<Object>} Upload result with download URL
   */
  async uploadFile(file, destination, metadata = {}) {
    try {
      if (!this.bucket) {
        throw new Error('Firebase Storage not initialized');
      }

      const filename = destination || `uploads/${uuidv4()}_${path.basename(file)}`;
      const fileUpload = this.bucket.file(filename);

      const options = {
        metadata: {
          contentType: metadata.contentType || 'application/octet-stream',
          metadata: {
            ...metadata,
            uploadedAt: new Date().toISOString(),
          },
        },
        public: metadata.public || false,
      };

      // Upload file
      let uploadResult;
      if (Buffer.isBuffer(file)) {
        uploadResult = await fileUpload.save(file, options);
      } else {
        uploadResult = await this.bucket.upload(file, {
          destination: filename,
          ...options,
        });
      }

      // Make file public if specified
      if (metadata.public) {
        await fileUpload.makePublic();
      }

      // Get download URL
      const downloadURL = await this.getDownloadURL(filename);

      logger.info('File uploaded to Firebase Storage', {
        filename,
        size: metadata.size,
      });

      return {
        filename,
        downloadURL,
        path: filename,
        contentType: metadata.contentType,
      };
    } catch (error) {
      logger.error('Error uploading file to Firebase Storage:', error);
      throw error;
    }
  }

  /**
   * Download file from Firebase Storage
   * @param {string} filePath - File path in storage
   * @returns {Promise<Buffer>} File buffer
   */
  async downloadFile(filePath) {
    try {
      if (!this.bucket) {
        throw new Error('Firebase Storage not initialized');
      }

      const file = this.bucket.file(filePath);
      const [buffer] = await file.download();

      logger.info('File downloaded from Firebase Storage', { filePath });

      return buffer;
    } catch (error) {
      logger.error('Error downloading file from Firebase Storage:', error);
      throw error;
    }
  }

  /**
   * Delete file from Firebase Storage
   * @param {string} filePath - File path in storage
   * @returns {Promise<void>}
   */
  async deleteFile(filePath) {
    try {
      if (!this.bucket) {
        throw new Error('Firebase Storage not initialized');
      }

      const file = this.bucket.file(filePath);
      await file.delete();

      logger.info('File deleted from Firebase Storage', { filePath });
    } catch (error) {
      logger.error('Error deleting file from Firebase Storage:', error);
      throw error;
    }
  }

  /**
   * Get download URL for file
   * @param {string} filePath - File path in storage
   * @param {number} expiresIn - Expiration time in milliseconds (default: 7 days)
   * @returns {Promise<string>} Download URL
   */
  async getDownloadURL(filePath, expiresIn = 7 * 24 * 60 * 60 * 1000) {
    try {
      if (!this.bucket) {
        throw new Error('Firebase Storage not initialized');
      }

      const file = this.bucket.file(filePath);

      // Check if file is public
      const [metadata] = await file.getMetadata();
      if (metadata.metadata?.public === 'true') {
        return `https://storage.googleapis.com/${this.bucket.name}/${filePath}`;
      }

      // Generate signed URL for private files
      const [signedUrl] = await file.getSignedUrl({
        action: 'read',
        expires: Date.now() + expiresIn,
      });

      return signedUrl;
    } catch (error) {
      logger.error('Error getting download URL:', error);
      throw error;
    }
  }

  /**
   * Get signed URL for uploading (client-side upload)
   * @param {string} filePath - Destination file path
   * @param {string} contentType - File content type
   * @param {number} expiresIn - Expiration time in milliseconds (default: 15 minutes)
   * @returns {Promise<string>} Signed upload URL
   */
  async getSignedUploadURL(filePath, contentType, expiresIn = 15 * 60 * 1000) {
    try {
      if (!this.bucket) {
        throw new Error('Firebase Storage not initialized');
      }

      const file = this.bucket.file(filePath);

      const [signedUrl] = await file.getSignedUrl({
        version: 'v4',
        action: 'write',
        expires: Date.now() + expiresIn,
        contentType,
      });

      logger.info('Signed upload URL generated', { filePath });

      return signedUrl;
    } catch (error) {
      logger.error('Error generating signed upload URL:', error);
      throw error;
    }
  }

  /**
   * List files in a directory
   * @param {string} prefix - Directory prefix
   * @param {Object} options - List options
   * @returns {Promise<Array>} Array of file metadata
   */
  async listFiles(prefix = '', options = {}) {
    try {
      if (!this.bucket) {
        throw new Error('Firebase Storage not initialized');
      }

      const [files] = await this.bucket.getFiles({
        prefix,
        maxResults: options.maxResults || 1000,
        pageToken: options.pageToken,
      });

      const fileList = await Promise.all(
        files.map(async (file) => {
          const [metadata] = await file.getMetadata();
          return {
            name: file.name,
            size: parseInt(metadata.size),
            contentType: metadata.contentType,
            created: metadata.timeCreated,
            updated: metadata.updated,
            bucket: metadata.bucket,
          };
        })
      );

      logger.info('Files listed from Firebase Storage', {
        prefix,
        count: fileList.length,
      });

      return fileList;
    } catch (error) {
      logger.error('Error listing files from Firebase Storage:', error);
      throw error;
    }
  }

  /**
   * Copy file to new location
   * @param {string} sourcePath - Source file path
   * @param {string} destinationPath - Destination file path
   * @returns {Promise<void>}
   */
  async copyFile(sourcePath, destinationPath) {
    try {
      if (!this.bucket) {
        throw new Error('Firebase Storage not initialized');
      }

      const sourceFile = this.bucket.file(sourcePath);
      const destinationFile = this.bucket.file(destinationPath);

      await sourceFile.copy(destinationFile);

      logger.info('File copied in Firebase Storage', {
        from: sourcePath,
        to: destinationPath,
      });
    } catch (error) {
      logger.error('Error copying file in Firebase Storage:', error);
      throw error;
    }
  }

  /**
   * Move file to new location
   * @param {string} sourcePath - Source file path
   * @param {string} destinationPath - Destination file path
   * @returns {Promise<void>}
   */
  async moveFile(sourcePath, destinationPath) {
    try {
      if (!this.bucket) {
        throw new Error('Firebase Storage not initialized');
      }

      const sourceFile = this.bucket.file(sourcePath);
      const destinationFile = this.bucket.file(destinationPath);

      await sourceFile.move(destinationFile);

      logger.info('File moved in Firebase Storage', {
        from: sourcePath,
        to: destinationPath,
      });
    } catch (error) {
      logger.error('Error moving file in Firebase Storage:', error);
      throw error;
    }
  }

  /**
   * Check if file exists
   * @param {string} filePath - File path
   * @returns {Promise<boolean>} True if file exists
   */
  async fileExists(filePath) {
    try {
      if (!this.bucket) {
        throw new Error('Firebase Storage not initialized');
      }

      const file = this.bucket.file(filePath);
      const [exists] = await file.exists();

      return exists;
    } catch (error) {
      logger.error('Error checking file existence:', error);
      return false;
    }
  }

  /**
   * Get file metadata
   * @param {string} filePath - File path
   * @returns {Promise<Object>} File metadata
   */
  async getFileMetadata(filePath) {
    try {
      if (!this.bucket) {
        throw new Error('Firebase Storage not initialized');
      }

      const file = this.bucket.file(filePath);
      const [metadata] = await file.getMetadata();

      return {
        name: metadata.name,
        bucket: metadata.bucket,
        size: parseInt(metadata.size),
        contentType: metadata.contentType,
        created: metadata.timeCreated,
        updated: metadata.updated,
        md5Hash: metadata.md5Hash,
      };
    } catch (error) {
      logger.error('Error getting file metadata:', error);
      throw error;
    }
  }
}

module.exports = new FirebaseStorageService();
