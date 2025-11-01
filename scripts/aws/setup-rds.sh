#!/bin/bash

# =========================================
# RDS PostgreSQL Setup Script
# =========================================
# This script creates and configures RDS PostgreSQL database
# Usage: ./setup-rds.sh <environment>
# Example: ./setup-rds.sh dev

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
DB_IDENTIFIER="${PROJECT_NAME}-${ENVIRONMENT}-db"
DB_NAME="${PROJECT_NAME}_${ENVIRONMENT}"
DB_USERNAME="towncar_admin"

print_info "Setting up RDS PostgreSQL for environment: $ENVIRONMENT"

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

# Set environment-specific configurations
if [ "$ENVIRONMENT" = "prod" ]; then
    INSTANCE_CLASS="db.t3.medium"
    ALLOCATED_STORAGE=100
    MULTI_AZ=true
    BACKUP_RETENTION=7
    DELETION_PROTECTION=true
    ENHANCED_MONITORING=true
elif [ "$ENVIRONMENT" = "staging" ]; then
    INSTANCE_CLASS="db.t3.small"
    ALLOCATED_STORAGE=50
    MULTI_AZ=false
    BACKUP_RETENTION=3
    DELETION_PROTECTION=false
    ENHANCED_MONITORING=true
else
    INSTANCE_CLASS="db.t3.micro"
    ALLOCATED_STORAGE=20
    MULTI_AZ=false
    BACKUP_RETENTION=1
    DELETION_PROTECTION=false
    ENHANCED_MONITORING=false
fi

# Check if RDS instance already exists
print_info "Checking if RDS instance exists..."
if aws rds describe-db-instances --db-instance-identifier "$DB_IDENTIFIER" &> /dev/null; then
    print_warning "RDS instance $DB_IDENTIFIER already exists"
    print_info "Displaying instance details:"
    aws rds describe-db-instances --db-instance-identifier "$DB_IDENTIFIER" \
        --query 'DBInstances[0].[DBInstanceIdentifier,DBInstanceStatus,Engine,EngineVersion,DBInstanceClass,AllocatedStorage]' \
        --output table
    exit 0
fi

# Generate secure password
print_info "Generating secure password..."
DB_PASSWORD=$(openssl rand -base64 32 | tr -dc 'a-zA-Z0-9!@#$%^&*' | head -c 32)

# Store password in AWS Secrets Manager
print_info "Storing credentials in AWS Secrets Manager..."
SECRET_NAME="${PROJECT_NAME}/${ENVIRONMENT}/db-credentials"

if aws secretsmanager describe-secret --secret-id "$SECRET_NAME" &> /dev/null; then
    print_warning "Secret $SECRET_NAME already exists, updating..."
    aws secretsmanager update-secret \
        --secret-id "$SECRET_NAME" \
        --secret-string "{\"username\":\"$DB_USERNAME\",\"password\":\"$DB_PASSWORD\",\"engine\":\"postgres\",\"dbname\":\"$DB_NAME\"}"
else
    aws secretsmanager create-secret \
        --name "$SECRET_NAME" \
        --description "RDS PostgreSQL credentials for ${ENVIRONMENT}" \
        --secret-string "{\"username\":\"$DB_USERNAME\",\"password\":\"$DB_PASSWORD\",\"engine\":\"postgres\",\"dbname\":\"$DB_NAME\"}" \
        --tags Key=Environment,Value="$ENVIRONMENT" Key=Project,Value=TownCar
fi

print_info "Credentials stored in Secrets Manager: $SECRET_NAME"

# Get VPC and subnet information (assumes they were created by Terraform)
print_info "Getting VPC and subnet information..."
VPC_ID=$(aws ec2 describe-vpcs \
    --filters "Name=tag:Name,Values=${PROJECT_NAME}-${ENVIRONMENT}-vpc" \
    --query 'Vpcs[0].VpcId' \
    --output text)

if [ "$VPC_ID" = "None" ] || [ -z "$VPC_ID" ]; then
    print_error "VPC not found. Please run Terraform to create VPC first."
    exit 1
fi

print_info "Found VPC: $VPC_ID"

# Get database subnet group
SUBNET_GROUP_NAME="${PROJECT_NAME}-${ENVIRONMENT}-db-subnet-group"
print_info "Checking for subnet group: $SUBNET_GROUP_NAME"

if ! aws rds describe-db-subnet-groups --db-subnet-group-name "$SUBNET_GROUP_NAME" &> /dev/null; then
    print_error "DB subnet group not found. Please run Terraform to create network infrastructure first."
    exit 1
fi

# Get security group
SECURITY_GROUP_NAME="${PROJECT_NAME}-${ENVIRONMENT}-rds-sg"
SECURITY_GROUP_ID=$(aws ec2 describe-security-groups \
    --filters "Name=tag:Name,Values=$SECURITY_GROUP_NAME" "Name=vpc-id,Values=$VPC_ID" \
    --query 'SecurityGroups[0].GroupId' \
    --output text)

if [ "$SECURITY_GROUP_ID" = "None" ] || [ -z "$SECURITY_GROUP_ID" ]; then
    print_error "Security group not found. Please run Terraform to create security groups first."
    exit 1
fi

print_info "Found security group: $SECURITY_GROUP_ID"

# Create parameter group
PARAMETER_GROUP_NAME="${PROJECT_NAME}-${ENVIRONMENT}-pg-params"
print_info "Creating parameter group: $PARAMETER_GROUP_NAME"

if aws rds describe-db-parameter-groups --db-parameter-group-name "$PARAMETER_GROUP_NAME" &> /dev/null; then
    print_warning "Parameter group already exists"
else
    aws rds create-db-parameter-group \
        --db-parameter-group-name "$PARAMETER_GROUP_NAME" \
        --db-parameter-group-family postgres15 \
        --description "Parameter group for ${PROJECT_NAME} ${ENVIRONMENT}"

    # Modify parameters
    aws rds modify-db-parameter-group \
        --db-parameter-group-name "$PARAMETER_GROUP_NAME" \
        --parameters \
            "ParameterName=rds.force_ssl,ParameterValue=1,ApplyMethod=immediate" \
            "ParameterName=log_statement,ParameterValue=all,ApplyMethod=immediate" \
            "ParameterName=log_min_duration_statement,ParameterValue=1000,ApplyMethod=immediate"
fi

# Create RDS instance
print_info "Creating RDS instance: $DB_IDENTIFIER"
print_info "This may take 10-15 minutes..."

CREATE_COMMAND="aws rds create-db-instance \
    --db-instance-identifier $DB_IDENTIFIER \
    --db-instance-class $INSTANCE_CLASS \
    --engine postgres \
    --engine-version 15.4 \
    --master-username $DB_USERNAME \
    --master-user-password $DB_PASSWORD \
    --allocated-storage $ALLOCATED_STORAGE \
    --storage-type gp3 \
    --storage-encrypted \
    --db-name $DB_NAME \
    --db-subnet-group-name $SUBNET_GROUP_NAME \
    --vpc-security-group-ids $SECURITY_GROUP_ID \
    --backup-retention-period $BACKUP_RETENTION \
    --preferred-backup-window 03:00-04:00 \
    --preferred-maintenance-window Mon:04:00-Mon:05:00 \
    --enable-cloudwatch-logs-exports postgresql upgrade \
    --db-parameter-group-name $PARAMETER_GROUP_NAME \
    --auto-minor-version-upgrade \
    --copy-tags-to-snapshot \
    --tags Key=Environment,Value=$ENVIRONMENT Key=Project,Value=TownCar Key=ManagedBy,Value=Terraform"

if [ "$MULTI_AZ" = true ]; then
    CREATE_COMMAND="$CREATE_COMMAND --multi-az"
fi

if [ "$DELETION_PROTECTION" = true ]; then
    CREATE_COMMAND="$CREATE_COMMAND --deletion-protection"
fi

if [ "$ENVIRONMENT" != "dev" ]; then
    CREATE_COMMAND="$CREATE_COMMAND --no-skip-final-snapshot"
fi

eval $CREATE_COMMAND

print_info "RDS instance creation initiated"

# Wait for instance to be available
print_info "Waiting for instance to become available..."
aws rds wait db-instance-available --db-instance-identifier "$DB_IDENTIFIER"

# Get instance endpoint
ENDPOINT=$(aws rds describe-db-instances \
    --db-instance-identifier "$DB_IDENTIFIER" \
    --query 'DBInstances[0].Endpoint.Address' \
    --output text)

print_info "RDS instance is now available!"
print_info "Endpoint: $ENDPOINT"
print_info "Database: $DB_NAME"
print_info "Username: $DB_USERNAME"
print_info "Password is stored in Secrets Manager: $SECRET_NAME"

# Update secret with endpoint
aws secretsmanager update-secret \
    --secret-id "$SECRET_NAME" \
    --secret-string "{\"username\":\"$DB_USERNAME\",\"password\":\"$DB_PASSWORD\",\"engine\":\"postgres\",\"host\":\"$ENDPOINT\",\"port\":5432,\"dbname\":\"$DB_NAME\"}"

print_info "Connection string: postgresql://$DB_USERNAME:<password>@$ENDPOINT:5432/$DB_NAME"
print_info "Setup complete!"
