#!/bin/bash

# =========================================
# Terraform Backend Setup Script
# =========================================
# This script creates S3 bucket and DynamoDB table for Terraform state
# Usage: ./setup-terraform-backend.sh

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

PROJECT_NAME="towncar"
REGION="us-east-1"
BUCKET_NAME="town-car-terraform-state"
DYNAMODB_TABLE="town-car-terraform-locks"

print_info "Setting up Terraform backend infrastructure"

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

ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
print_info "AWS Account ID: $ACCOUNT_ID"

# Create S3 bucket for Terraform state
print_info "Creating S3 bucket for Terraform state: $BUCKET_NAME"
if aws s3api head-bucket --bucket "$BUCKET_NAME" 2>/dev/null; then
    print_warning "Bucket $BUCKET_NAME already exists"
else
    # Note: us-east-1 doesn't need LocationConstraint
    aws s3api create-bucket \
        --bucket "$BUCKET_NAME" \
        --region "$REGION"

    print_info "Bucket created successfully"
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

# Enable lifecycle policy to clean up old versions
print_info "Setting lifecycle policy for old versions"
cat > /tmp/lifecycle-policy.json <<EOF
{
    "Rules": [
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

# Add bucket tags
print_info "Adding tags to $BUCKET_NAME"
aws s3api put-bucket-tagging \
    --bucket "$BUCKET_NAME" \
    --tagging "TagSet=[
        {Key=Purpose,Value=TerraformState},
        {Key=Project,Value=TownCar},
        {Key=ManagedBy,Value=DevOps}
    ]"

# Create DynamoDB table for state locking
print_info "Creating DynamoDB table for state locking: $DYNAMODB_TABLE"
if aws dynamodb describe-table --table-name "$DYNAMODB_TABLE" &> /dev/null; then
    print_warning "DynamoDB table $DYNAMODB_TABLE already exists"
else
    aws dynamodb create-table \
        --table-name "$DYNAMODB_TABLE" \
        --attribute-definitions AttributeName=LockID,AttributeType=S \
        --key-schema AttributeName=LockID,KeyType=HASH \
        --provisioned-throughput ReadCapacityUnits=5,WriteCapacityUnits=5 \
        --tags Key=Purpose,Value=TerraformLocking Key=Project,Value=TownCar Key=ManagedBy,Value=DevOps

    print_info "Waiting for DynamoDB table to be created..."
    aws dynamodb wait table-exists --table-name "$DYNAMODB_TABLE"
    print_info "DynamoDB table created successfully"
fi

# Enable point-in-time recovery for DynamoDB table
print_info "Enabling point-in-time recovery for DynamoDB table"
aws dynamodb update-continuous-backups \
    --table-name "$DYNAMODB_TABLE" \
    --point-in-time-recovery-specification PointInTimeRecoveryEnabled=true

# Display summary
print_info "Terraform backend setup completed successfully!"
echo ""
echo "========================================="
echo "Terraform Backend Configuration:"
echo "========================================="
echo "S3 Bucket:       $BUCKET_NAME"
echo "DynamoDB Table:  $DYNAMODB_TABLE"
echo "Region:          $REGION"
echo "Account ID:      $ACCOUNT_ID"
echo "========================================="
echo ""
echo "Add the following to your Terraform configuration:"
echo ""
cat <<EOF
terraform {
  backend "s3" {
    bucket         = "$BUCKET_NAME"
    key            = "path/to/terraform.tfstate"
    region         = "$REGION"
    encrypt        = true
    dynamodb_table = "$DYNAMODB_TABLE"
  }
}
EOF

print_info "Setup complete!"
