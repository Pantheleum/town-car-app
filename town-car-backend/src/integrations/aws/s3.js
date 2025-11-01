/**
 * AWS S3 Client Configuration
 */

const { S3Client } = require('@aws-sdk/client-s3');
const logger = require('../../config/logger');

class S3ClientWrapper {
  constructor() {
    this.s3Client = null;
    this.bucket = process.env.AWS_S3_BUCKET;
    this.region = process.env.AWS_REGION || 'us-east-1';
    this.initialized = false;
    this.initialize();
  }

  initialize() {
    try {
      if (!process.env.AWS_ACCESS_KEY_ID || !process.env.AWS_SECRET_ACCESS_KEY) {
        logger.warn('AWS credentials not configured. S3 features will be disabled.');
        return;
      }

      this.s3Client = new S3Client({
        region: this.region,
        credentials: {
          accessKeyId: process.env.AWS_ACCESS_KEY_ID,
          secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
        },
      });

      this.initialized = true;
      logger.info('AWS S3 client initialized', { region: this.region, bucket: this.bucket });
    } catch (error) {
      logger.error('Failed to initialize AWS S3 client:', error);
      this.initialized = false;
    }
  }

  getClient() {
    if (!this.initialized) {
      throw new Error('S3 client not initialized');
    }
    return this.s3Client;
  }

  getBucket() {
    return this.bucket;
  }

  getRegion() {
    return this.region;
  }

  isInitialized() {
    return this.initialized;
  }
}

module.exports = new S3ClientWrapper();
