/**
 * Mock AWS SDK for testing
 * Simulates S3 operations without actual AWS calls
 */

const mockS3Files = new Map();

/**
 * Mock S3 Upload
 */
const mockS3 = {
  upload: jest.fn((params, callback) => {
    const fileKey = params.Key || `mock-file-${Date.now()}`;
    const fileData = {
      key: fileKey,
      bucket: params.Bucket,
      body: params.Body,
      contentType: params.ContentType,
      acl: params.ACL,
      uploadedAt: new Date(),
      eTag: `"${Date.now()}"`,
      location: `https://${params.Bucket}.s3.amazonaws.com/${fileKey}`,
    };

    mockS3Files.set(fileKey, fileData);

    const result = {
      ETag: fileData.eTag,
      Location: fileData.location,
      Key: fileKey,
      Bucket: params.Bucket,
    };

    if (callback) {
      callback(null, result);
    }

    return {
      promise: () => Promise.resolve(result),
    };
  }),

  getObject: jest.fn((params, callback) => {
    const fileData = mockS3Files.get(params.Key);

    if (!fileData) {
      const error = new Error('The specified key does not exist.');
      error.code = 'NoSuchKey';
      error.statusCode = 404;

      if (callback) {
        callback(error);
      }

      return {
        promise: () => Promise.reject(error),
      };
    }

    const result = {
      Body: fileData.body,
      ContentType: fileData.contentType,
      ETag: fileData.eTag,
      LastModified: fileData.uploadedAt,
    };

    if (callback) {
      callback(null, result);
    }

    return {
      promise: () => Promise.resolve(result),
    };
  }),

  deleteObject: jest.fn((params, callback) => {
    mockS3Files.delete(params.Key);

    const result = {
      DeleteMarker: true,
      VersionId: 'mock-version-id',
    };

    if (callback) {
      callback(null, result);
    }

    return {
      promise: () => Promise.resolve(result),
    };
  }),

  listObjectsV2: jest.fn((params, callback) => {
    const files = Array.from(mockS3Files.values())
      .filter(file => file.bucket === params.Bucket)
      .filter(file => !params.Prefix || file.key.startsWith(params.Prefix));

    const contents = files.map(file => ({
      Key: file.key,
      LastModified: file.uploadedAt,
      ETag: file.eTag,
      Size: file.body ? file.body.length : 0,
      StorageClass: 'STANDARD',
    }));

    const result = {
      IsTruncated: false,
      Contents: contents,
      Name: params.Bucket,
      Prefix: params.Prefix || '',
      MaxKeys: params.MaxKeys || 1000,
      KeyCount: contents.length,
    };

    if (callback) {
      callback(null, result);
    }

    return {
      promise: () => Promise.resolve(result),
    };
  }),

  headObject: jest.fn((params, callback) => {
    const fileData = mockS3Files.get(params.Key);

    if (!fileData) {
      const error = new Error('Not Found');
      error.code = 'NotFound';
      error.statusCode = 404;

      if (callback) {
        callback(error);
      }

      return {
        promise: () => Promise.reject(error),
      };
    }

    const result = {
      ContentType: fileData.contentType,
      ETag: fileData.eTag,
      LastModified: fileData.uploadedAt,
      ContentLength: fileData.body ? fileData.body.length : 0,
    };

    if (callback) {
      callback(null, result);
    }

    return {
      promise: () => Promise.resolve(result),
    };
  }),

  getSignedUrl: jest.fn((operation, params) => {
    const key = params.Key || 'mock-file';
    return `https://mock-bucket.s3.amazonaws.com/${key}?X-Amz-Signature=mock-signature`;
  }),

  getSignedUrlPromise: jest.fn((operation, params) => {
    const key = params.Key || 'mock-file';
    return Promise.resolve(
      `https://mock-bucket.s3.amazonaws.com/${key}?X-Amz-Signature=mock-signature`
    );
  }),
};

/**
 * Mock AWS Constructor
 */
const mockAWS = {
  S3: jest.fn(() => mockS3),
  config: {
    update: jest.fn(),
  },
};

/**
 * Helper to create mock file buffer
 */
function createMockFileBuffer(content = 'mock file content') {
  return Buffer.from(content);
}

/**
 * Helper to create mock image buffer
 */
function createMockImageBuffer() {
  // Minimal valid PNG buffer
  return Buffer.from([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
    0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
  ]);
}

/**
 * Simulate S3 upload failure
 */
function simulateS3UploadFailure(errorCode = 'ServiceUnavailable') {
  mockS3.upload.mockImplementationOnce((params, callback) => {
    const error = new Error('Service unavailable');
    error.code = errorCode;
    error.statusCode = 503;

    if (callback) {
      callback(error);
    }

    return {
      promise: () => Promise.reject(error),
    };
  });
}

/**
 * Simulate S3 access denied
 */
function simulateS3AccessDenied() {
  mockS3.upload.mockImplementationOnce((params, callback) => {
    const error = new Error('Access Denied');
    error.code = 'AccessDenied';
    error.statusCode = 403;

    if (callback) {
      callback(error);
    }

    return {
      promise: () => Promise.reject(error),
    };
  });
}

/**
 * Get all mock S3 files
 */
function getMockS3Files() {
  return Array.from(mockS3Files.values());
}

/**
 * Clear all mock S3 files
 */
function clearMockS3Files() {
  mockS3Files.clear();
}

/**
 * Find file by key
 */
function findFileByKey(key) {
  return mockS3Files.get(key);
}

/**
 * Verify file was uploaded
 */
function verifyFileUploaded(key) {
  return mockS3Files.has(key);
}

/**
 * Reset all mocks
 */
function resetMockAWS() {
  mockS3Files.clear();
  jest.clearAllMocks();
}

module.exports = {
  mockAWS,
  mockS3,
  createMockFileBuffer,
  createMockImageBuffer,
  simulateS3UploadFailure,
  simulateS3AccessDenied,
  getMockS3Files,
  clearMockS3Files,
  findFileByKey,
  verifyFileUploaded,
  resetMockAWS,
};
