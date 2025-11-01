/**
 * AWS S3 Service - File Operations
 */

const {
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
  ListObjectsV2Command,
  CopyObjectCommand,
  HeadObjectCommand
} = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
const s3Client = require('./s3');
const logger = require('../../config/logger');
const { v4: uuidv4 } = require('uuid');
const path = require('path');

class S3Service {
  async uploadFile(file, destination, metadata = {}) {
    try {
      if (!s3Client.isInitialized()) {
        throw new Error('S3 client not initialized');
      }

      const filename = destination || `uploads/${uuidv4()}_${path.basename(file.originalname || 'file')}`;
      const client = s3Client.getClient();
      const bucket = s3Client.getBucket();

      const command = new PutObjectCommand({
        Bucket: bucket,
        Key: filename,
        Body: file.buffer || file,
        ContentType: metadata.contentType || file.mimetype || 'application/octet-stream',
        Metadata: metadata,
      });

      await client.send(command);

      const url = `https://${bucket}.s3.${s3Client.getRegion()}.amazonaws.com/${filename}`;

      logger.info('File uploaded to S3', { filename, bucket });

      return {
        filename,
        url,
        bucket,
        key: filename,
      };
    } catch (error) {
      logger.error('Error uploading file to S3:', error);
      throw error;
    }
  }

  async downloadFile(key) {
    try {
      if (!s3Client.isInitialized()) {
        throw new Error('S3 client not initialized');
      }

      const client = s3Client.getClient();
      const bucket = s3Client.getBucket();

      const command = new GetObjectCommand({
        Bucket: bucket,
        Key: key,
      });

      const response = await client.send(command);
      const stream = response.Body;

      // Convert stream to buffer
      const chunks = [];
      for await (const chunk of stream) {
        chunks.push(chunk);
      }
      const buffer = Buffer.concat(chunks);

      logger.info('File downloaded from S3', { key });

      return buffer;
    } catch (error) {
      logger.error('Error downloading file from S3:', error);
      throw error;
    }
  }

  async deleteFile(key) {
    try {
      if (!s3Client.isInitialized()) {
        throw new Error('S3 client not initialized');
      }

      const client = s3Client.getClient();
      const bucket = s3Client.getBucket();

      const command = new DeleteObjectCommand({
        Bucket: bucket,
        Key: key,
      });

      await client.send(command);

      logger.info('File deleted from S3', { key });
    } catch (error) {
      logger.error('Error deleting file from S3:', error);
      throw error;
    }
  }

  async getSignedUrl(key, expiresIn = 3600) {
    try {
      if (!s3Client.isInitialized()) {
        throw new Error('S3 client not initialized');
      }

      const client = s3Client.getClient();
      const bucket = s3Client.getBucket();

      const command = new GetObjectCommand({
        Bucket: bucket,
        Key: key,
      });

      const signedUrl = await getSignedUrl(client, command, { expiresIn });

      logger.info('Signed URL generated', { key, expiresIn });

      return signedUrl;
    } catch (error) {
      logger.error('Error generating signed URL:', error);
      throw error;
    }
  }

  async listFiles(prefix = '', maxKeys = 1000) {
    try {
      if (!s3Client.isInitialized()) {
        throw new Error('S3 client not initialized');
      }

      const client = s3Client.getClient();
      const bucket = s3Client.getBucket();

      const command = new ListObjectsV2Command({
        Bucket: bucket,
        Prefix: prefix,
        MaxKeys: maxKeys,
      });

      const response = await client.send(command);

      const files = (response.Contents || []).map(item => ({
        key: item.Key,
        size: item.Size,
        lastModified: item.LastModified,
      }));

      return files;
    } catch (error) {
      logger.error('Error listing files from S3:', error);
      throw error;
    }
  }

  async copyFile(sourceKey, destinationKey) {
    try {
      if (!s3Client.isInitialized()) {
        throw new Error('S3 client not initialized');
      }

      const client = s3Client.getClient();
      const bucket = s3Client.getBucket();

      const command = new CopyObjectCommand({
        Bucket: bucket,
        CopySource: `${bucket}/${sourceKey}`,
        Key: destinationKey,
      });

      await client.send(command);

      logger.info('File copied in S3', { from: sourceKey, to: destinationKey });
    } catch (error) {
      logger.error('Error copying file in S3:', error);
      throw error;
    }
  }

  async fileExists(key) {
    try {
      if (!s3Client.isInitialized()) {
        throw new Error('S3 client not initialized');
      }

      const client = s3Client.getClient();
      const bucket = s3Client.getBucket();

      const command = new HeadObjectCommand({
        Bucket: bucket,
        Key: key,
      });

      await client.send(command);
      return true;
    } catch (error) {
      if (error.name === 'NotFound') {
        return false;
      }
      throw error;
    }
  }
}

module.exports = new S3Service();
