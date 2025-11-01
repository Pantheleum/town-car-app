#!/bin/bash

# =========================================
# S3 Bucket Setup Script
# =========================================
# This script creates and configures S3 buckets for the Town Car application
# Usage: ./setup-s3.sh <environment>
# Example: ./setup-s3.sh dev

set -e

# Color codes for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Functions
print_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

# Check if environment parameter is provided
if [ -z "$1" ]; then
    print_error "Environment parameter is required"
    echo "Usage: $0 <environment>"
    echo "Example: $0 dev"
    exit 1
fi

ENVIRONMENT=$1
PROJECT_NAME="towncar"
REGION="us-east-1"
BUCKET_NAME="${PROJECT_NAME}-storage-${ENVIRONMENT}"
LOGS_BUCKET_NAME="${PROJECT_NAME}-storage-${ENVIRONMENT}-logs"

print_info "Setting up S3 buckets for environment: $ENVIRONMENT"

# Validate environment
if [[ ! "$ENVIRONMENT" =~ ^(dev|staging|prod)$ ]]; then
    print_error "Invalid environment. Must be dev, staging, or prod"
    exit 1
fi

# Check if AWS CLI is installed
if ! command -v aws &> /dev/null; then
    print_error "AWS CLI is not installed. Please install it first."
    exit 1
fi

# Check AWS credentials
print_info "Checking AWS credentials..."
if ! aws sts get-caller-identity &> /dev/null; then
    print_error "AWS credentials are not configured or invalid"
    exit 1
fi

print_info "AWS credentials verified"

# Create main storage bucket
print_info "Creating main storage bucket: $BUCKET_NAME"
if aws s3api head-bucket --bucket "$BUCKET_NAME" 2>/dev/null; then
    print_warning "Bucket $BUCKET_NAME already exists"
else
    aws s3api create-bucket \
        --bucket "$BUCKET_NAME" \
        --region "$REGION" \
        --create-bucket-configuration LocationConstraint="$REGION" 2>/dev/null || \
    aws s3api create-bucket \
        --bucket "$BUCKET_NAME" \
        --region "$REGION"

    print_info "Bucket $BUCKET_NAME created successfully"
fi

# Enable versioning
print_info "Enabling versioning on $BUCKET_NAME"
aws s3api put-bucket-versioning \
    --bucket "$BUCKET_NAME" \
    --versioning-configuration Status=Enabled

# Enable encryption
print_info "Enabling encryption on $BUCKET_NAME"
aws s3api put-bucket-encryption \
    --bucket "$BUCKET_NAME" \
    --server-side-encryption-configuration '{
        "Rules": [{
            "ApplyServerSideEncryptionByDefault": {
                "SSEAlgorithm": "AES256"
            },
            "BucketKeyEnabled": true
        }]
    }'

# Block public access
print_info "Blocking public access on $BUCKET_NAME"
aws s3api put-public-access-block \
    --bucket "$BUCKET_NAME" \
    --public-access-block-configuration \
        "BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true"

# Add bucket tags
print_info "Adding tags to $BUCKET_NAME"
aws s3api put-bucket-tagging \
    --bucket "$BUCKET_NAME" \
    --tagging "TagSet=[
        {Key=Environment,Value=$ENVIRONMENT},
        {Key=Project,Value=TownCar},
        {Key=ManagedBy,Value=Terraform}
    ]"

# Create logs bucket
print_info "Creating logs bucket: $LOGS_BUCKET_NAME"
if aws s3api head-bucket --bucket "$LOGS_BUCKET_NAME" 2>/dev/null; then
    print_warning "Logs bucket $LOGS_BUCKET_NAME already exists"
else
    aws s3api create-bucket \
        --bucket "$LOGS_BUCKET_NAME" \
        --region "$REGION" \
        --create-bucket-configuration LocationConstraint="$REGION" 2>/dev/null || \
    aws s3api create-bucket \
        --bucket "$LOGS_BUCKET_NAME" \
        --region "$REGION"

    print_info "Logs bucket $LOGS_BUCKET_NAME created successfully"
fi

# Configure logs bucket
print_info "Configuring logs bucket"
aws s3api put-bucket-encryption \
    --bucket "$LOGS_BUCKET_NAME" \
    --server-side-encryption-configuration '{
        "Rules": [{
            "ApplyServerSideEncryptionByDefault": {
                "SSEAlgorithm": "AES256"
            }
        }]
    }'

aws s3api put-public-access-block \
    --bucket "$LOGS_BUCKET_NAME" \
    --public-access-block-configuration \
        "BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true"

# Enable access logging
print_info "Enabling access logging"
aws s3api put-bucket-logging \
    --bucket "$BUCKET_NAME" \
    --bucket-logging-status "{
        \"LoggingEnabled\": {
            \"TargetBucket\": \"$LOGS_BUCKET_NAME\",
            \"TargetPrefix\": \"access-logs/\"
        }
    }"

# Set lifecycle policy
print_info "Setting lifecycle policy"
if [ "$ENVIRONMENT" = "prod" ]; then
    TRANSITION_DAYS=90
elif [ "$ENVIRONMENT" = "staging" ]; then
    TRANSITION_DAYS=60
else
    TRANSITION_DAYS=30
fi

cat > /tmp/lifecycle-policy.json <<EOF
{
    "Rules": [
        {
            "Id": "transition-to-ia",
            "Status": "Enabled",
            "Filter": {
                "Prefix": "uploads/"
            },
            "Transitions": [
                {
                    "Days": $TRANSITION_DAYS,
                    "StorageClass": "STANDARD_IA"
                }
            ]
        },
        {
            "Id": "cleanup-temp-files",
            "Status": "Enabled",
            "Filter": {
                "Prefix": "temp/"
            },
            "Expiration": {
                "Days": 7
            }
        },
        {
            "Id": "cleanup-multipart-uploads",
            "Status": "Enabled",
            "Filter": {},
            "AbortIncompleteMultipartUpload": {
                "DaysAfterInitiation": 7
            }
        },
        {
            "Id": "expire-old-versions",
            "Status": "Enabled",
            "Filter": {},
            "NoncurrentVersionExpiration": {
                "NoncurrentDays": 90
            }
        }
    ]
}
EOF

aws s3api put-bucket-lifecycle-configuration \
    --bucket "$BUCKET_NAME" \
    --lifecycle-configuration file:///tmp/lifecycle-policy.json

rm /tmp/lifecycle-policy.json

# Set CORS configuration
print_info "Setting CORS configuration"
if [ "$ENVIRONMENT" = "prod" ]; then
    CORS_ORIGINS='["https://towncar.com","https://www.towncar.com"]'
elif [ "$ENVIRONMENT" = "staging" ]; then
    CORS_ORIGINS='["https://staging.towncar.com"]'
else
    CORS_ORIGINS='["*"]'
fi

cat > /tmp/cors-config.json <<EOF
{
    "CORSRules": [
        {
            "AllowedHeaders": ["*"],
            "AllowedMethods": ["GET", "HEAD", "PUT", "POST", "DELETE"],
            "AllowedOrigins": $CORS_ORIGINS,
            "ExposeHeaders": ["ETag"],
            "MaxAgeSeconds": 3000
        }
    ]
}
EOF

aws s3api put-bucket-cors \
    --bucket "$BUCKET_NAME" \
    --cors-configuration file:///tmp/cors-config.json

rm /tmp/cors-config.json

print_info "S3 bucket setup completed successfully!"
print_info "Main bucket: s3://$BUCKET_NAME"
print_info "Logs bucket: s3://$LOGS_BUCKET_NAME"

# Display bucket details
print_info "Bucket details:"
aws s3api get-bucket-location --bucket "$BUCKET_NAME"
aws s3api get-bucket-versioning --bucket "$BUCKET_NAME"

print_info "Setup complete!"
