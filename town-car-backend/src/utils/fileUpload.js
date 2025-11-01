const fs = require('fs').promises;
const path = require('path');
const crypto = require('crypto');
const AppError = require('./AppError');

/**
 * File upload utility for handling file uploads
 */
class FileUpload {
  /**
   * Validate file type and size
   * @param {Object} file - File object
   * @param {Array} allowedTypes - Allowed MIME types
   * @param {Number} maxSize - Maximum file size in bytes (default: 5MB)
   * @returns {Boolean} True if valid
   */
  static validateFile(file, allowedTypes = [], maxSize = 5 * 1024 * 1024) {
    if (!file) {
      throw new AppError('No file provided', 400);
    }

    // Check file size
    if (file.size > maxSize) {
      throw new AppError(
        `File size exceeds maximum allowed size of ${maxSize / (1024 * 1024)}MB`,
        400
      );
    }

    // Check file type
    if (allowedTypes.length > 0 && !allowedTypes.includes(file.mimetype)) {
      throw new AppError(
        `File type ${file.mimetype} not allowed. Allowed types: ${allowedTypes.join(', ')}`,
        400
      );
    }

    return true;
  }

  /**
   * Generate unique filename
   * @param {String} originalName - Original filename
   * @returns {String} Unique filename
   */
  static generateUniqueFilename(originalName) {
    const timestamp = Date.now();
    const randomString = crypto.randomBytes(8).toString('hex');
    const extension = path.extname(originalName);
    const baseName = path.basename(originalName, extension);

    // Clean the base name (remove special characters)
    const cleanBaseName = baseName.replace(/[^a-zA-Z0-9]/g, '_');

    return `${cleanBaseName}_${timestamp}_${randomString}${extension}`;
  }

  /**
   * Upload file to local storage
   * @param {Object} file - File object from multer
   * @param {String} folder - Destination folder (e.g., 'vehicles', 'profiles')
   * @returns {Object} Upload result with file path and URL
   */
  static async uploadToLocal(file, folder = 'uploads') {
    try {
      // Validate file
      const allowedImageTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
      this.validateFile(file, allowedImageTypes, 5 * 1024 * 1024);

      // Create uploads directory if it doesn't exist
      const uploadsDir = path.join(process.cwd(), 'uploads', folder);
      await fs.mkdir(uploadsDir, { recursive: true });

      // Generate unique filename
      const filename = this.generateUniqueFilename(file.originalname);
      const filePath = path.join(uploadsDir, filename);

      // Write file to disk
      await fs.writeFile(filePath, file.buffer);

      // Generate URL
      const fileUrl = `/uploads/${folder}/${filename}`;

      return {
        filename,
        filePath,
        fileUrl,
        mimetype: file.mimetype,
        size: file.size,
      };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError(`Failed to upload file: ${error.message}`, 500);
    }
  }

  /**
   * Upload document file to local storage
   * @param {Object} file - File object from multer
   * @param {String} folder - Destination folder
   * @returns {Object} Upload result
   */
  static async uploadDocument(file, folder = 'documents') {
    try {
      // Validate file - allow documents
      const allowedDocTypes = [
        'application/pdf',
        'image/jpeg',
        'image/jpg',
        'image/png',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      ];
      this.validateFile(file, allowedDocTypes, 10 * 1024 * 1024); // 10MB for documents

      // Create uploads directory if it doesn't exist
      const uploadsDir = path.join(process.cwd(), 'uploads', folder);
      await fs.mkdir(uploadsDir, { recursive: true });

      // Generate unique filename
      const filename = this.generateUniqueFilename(file.originalname);
      const filePath = path.join(uploadsDir, filename);

      // Write file to disk
      await fs.writeFile(filePath, file.buffer);

      // Generate URL
      const fileUrl = `/uploads/${folder}/${filename}`;

      return {
        filename,
        filePath,
        fileUrl,
        mimetype: file.mimetype,
        size: file.size,
      };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError(`Failed to upload document: ${error.message}`, 500);
    }
  }

  /**
   * Delete file from local storage
   * @param {String} filePath - File path to delete
   * @returns {Boolean} True if deleted
   */
  static async deleteFile(filePath) {
    try {
      // Check if file exists
      await fs.access(filePath);

      // Delete file
      await fs.unlink(filePath);

      return true;
    } catch (error) {
      // File doesn't exist or couldn't be deleted
      console.error('Error deleting file:', error.message);
      return false;
    }
  }

  /**
   * Upload to AWS S3 (Stub for future implementation)
   * @param {Object} file - File object
   * @param {String} bucket - S3 bucket name
   * @param {String} key - S3 object key
   * @returns {Object} Upload result
   */
  static async uploadToS3(file, bucket, key) {
    // TODO: Implement AWS S3 upload using AWS SDK
    // This is a stub for future implementation
    throw new AppError('S3 upload not yet implemented. Use local upload instead.', 501);
  }

  /**
   * Get file extension from mimetype
   * @param {String} mimetype - MIME type
   * @returns {String} File extension
   */
  static getExtensionFromMimetype(mimetype) {
    const mimeMap = {
      'image/jpeg': '.jpg',
      'image/jpg': '.jpg',
      'image/png': '.png',
      'image/gif': '.gif',
      'image/webp': '.webp',
      'application/pdf': '.pdf',
      'application/msword': '.doc',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
    };

    return mimeMap[mimetype] || '';
  }
}

module.exports = FileUpload;
