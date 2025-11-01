# AWS S3 Integration

## Overview

AWS S3 integration provides cloud storage for files, invoices, receipts, and documents.

## Setup Instructions

### 1. Create AWS Account
1. Go to [AWS Console](https://aws.amazon.com)
2. Sign up for account
3. Complete verification

### 2. Create S3 Bucket
1. Go to S3 service
2. Create bucket with unique name (e.g., `towncar-storage-prod`)
3. Choose region (e.g., `us-east-1`)
4. Configure bucket settings (block public access for sensitive files)

### 3. Create IAM User
1. Go to IAM > Users
2. Create user for programmatic access
3. Attach policy: `AmazonS3FullAccess` (or create custom policy)
4. Save Access Key ID and Secret Access Key

### 4. Environment Variables
```bash
AWS_ACCESS_KEY_ID=AKIA...
AWS_SECRET_ACCESS_KEY=your_secret_key_here
AWS_REGION=us-east-1
AWS_S3_BUCKET=towncar-storage
```

## Usage Examples

### Upload File
```javascript
const s3Service = require('./integrations/aws/s3Service');

// From multer upload
const result = await s3Service.uploadFile(
  req.file,
  'invoices/invoice-123.pdf',
  { contentType: 'application/pdf' }
);
```

### Get Signed URL
```javascript
// Generate temporary download URL (valid for 1 hour)
const url = await s3Service.getSignedUrl('invoices/invoice-123.pdf', 3600);
```

### Delete File
```javascript
await s3Service.deleteFile('temp/old-file.jpg');
```

### List Files
```javascript
const files = await s3Service.listFiles('invoices/');
```

## S3 Bucket Structure

```
towncar-storage/
├── invoices/
│   └── {appointmentId}/
│       └── invoice.pdf
├── receipts/
│   └── {paymentId}/
│       └── receipt.pdf
├── profile-pictures/
│   └── {userId}/
│       └── avatar.jpg
└── documents/
    └── {category}/
        └── file.pdf
```

## Security

### IAM Policy Example
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "s3:PutObject",
        "s3:GetObject",
        "s3:DeleteObject",
        "s3:ListBucket"
      ],
      "Resource": [
        "arn:aws:s3:::towncar-storage/*",
        "arn:aws:s3:::towncar-storage"
      ]
    }
  ]
}
```

### Bucket Policy (Public Read for specific folders)
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PublicReadGetObject",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::towncar-storage/public/*"
    }
  ]
}
```

## Cost Estimates

- **Storage**: $0.023 per GB/month
- **GET Requests**: $0.0004 per 1,000 requests
- **PUT Requests**: $0.005 per 1,000 requests
- **Data Transfer Out**: $0.09 per GB (first 10 TB)

### Monthly Estimate (10GB storage, 50k requests)
- Storage: $0.23
- Requests: $0.27
- **Total**: ~$0.50/month

## Best Practices

1. Use folder structure for organization
2. Set lifecycle policies to archive old files
3. Enable versioning for important files
4. Use signed URLs for temporary access
5. Implement file size limits
6. Compress files before upload

## Testing

```bash
node scripts/test-integrations/test-s3.js
```

## Alternative: Local Storage

If S3 is not configured, the application falls back to local filesystem storage. Configure in `.env`:

```bash
UPLOAD_PATH=./uploads
MAX_FILE_SIZE=5242880
```

## Troubleshooting

**Access Denied**: Check IAM permissions
**Bucket Not Found**: Verify bucket name and region
**Slow Uploads**: Consider using multipart upload for large files
**Costs Too High**: Enable lifecycle policies, use S3 Glacier for archives
