#!/bin/bash

# =========================================
# ElastiCache Redis Setup Script
# =========================================
# This script creates and configures ElastiCache Redis cluster
# Usage: ./setup-redis.sh <environment>
# Example: ./setup-redis.sh dev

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
REDIS_ID="${PROJECT_NAME}-${ENVIRONMENT}-redis"

print_info "Setting up ElastiCache Redis for environment: $ENVIRONMENT"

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
    NODE_TYPE="cache.t3.medium"
    NUM_CACHE_NODES=3
    AUTOMATIC_FAILOVER=true
    MULTI_AZ=true
    SNAPSHOT_RETENTION=7
elif [ "$ENVIRONMENT" = "staging" ]; then
    NODE_TYPE="cache.t3.small"
    NUM_CACHE_NODES=2
    AUTOMATIC_FAILOVER=true
    MULTI_AZ=true
    SNAPSHOT_RETENTION=3
else
    NODE_TYPE="cache.t3.micro"
    NUM_CACHE_NODES=1
    AUTOMATIC_FAILOVER=false
    MULTI_AZ=false
    SNAPSHOT_RETENTION=1
fi

# Check if Redis cluster already exists
print_info "Checking if Redis cluster exists..."
if aws elasticache describe-replication-groups --replication-group-id "$REDIS_ID" &> /dev/null; then
    print_warning "Redis cluster $REDIS_ID already exists"
    print_info "Displaying cluster details:"
    aws elasticache describe-replication-groups \
        --replication-group-id "$REDIS_ID" \
        --query 'ReplicationGroups[0].[ReplicationGroupId,Status,NodeGroups[0].PrimaryEndpoint.Address,NodeGroups[0].PrimaryEndpoint.Port]' \
        --output table
    exit 0
fi

# Get VPC and subnet information
print_info "Getting VPC and subnet information..."
VPC_ID=$(aws ec2 describe-vpcs \
    --filters "Name=tag:Name,Values=${PROJECT_NAME}-${ENVIRONMENT}-vpc" \
    --query 'Vpcs[0].VpcId' \
    --output text)

if [ "$VPC_ID" = "None" ] || [ -z "$VPC_ID" ]; then
    print_error "VPC not found. Please create VPC first."
    exit 1
fi

print_info "Found VPC: $VPC_ID"

# Get private subnets
SUBNET_IDS=$(aws ec2 describe-subnets \
    --filters "Name=vpc-id,Values=$VPC_ID" "Name=tag:Type,Values=Private" \
    --query 'Subnets[*].SubnetId' \
    --output text)

if [ -z "$SUBNET_IDS" ]; then
    print_error "Private subnets not found. Please create subnets first."
    exit 1
fi

print_info "Found private subnets: $SUBNET_IDS"

# Create subnet group
SUBNET_GROUP_NAME="${PROJECT_NAME}-${ENVIRONMENT}-redis-subnet-group"
print_info "Creating subnet group: $SUBNET_GROUP_NAME"

if aws elasticache describe-cache-subnet-groups --cache-subnet-group-name "$SUBNET_GROUP_NAME" &> /dev/null; then
    print_warning "Subnet group already exists"
else
    aws elasticache create-cache-subnet-group \
        --cache-subnet-group-name "$SUBNET_GROUP_NAME" \
        --cache-subnet-group-description "Subnet group for ${PROJECT_NAME} ${ENVIRONMENT} Redis" \
        --subnet-ids $SUBNET_IDS \
        --tags Key=Environment,Value="$ENVIRONMENT" Key=Project,Value=TownCar

    print_info "Subnet group created"
fi

# Get security group
SECURITY_GROUP_NAME="${PROJECT_NAME}-${ENVIRONMENT}-redis-sg"
SECURITY_GROUP_ID=$(aws ec2 describe-security-groups \
    --filters "Name=tag:Name,Values=$SECURITY_GROUP_NAME" "Name=vpc-id,Values=$VPC_ID" \
    --query 'SecurityGroups[0].GroupId' \
    --output text)

if [ "$SECURITY_GROUP_ID" = "None" ] || [ -z "$SECURITY_GROUP_ID" ]; then
    print_error "Security group not found. Please run setup-security-groups.sh first."
    exit 1
fi

print_info "Found security group: $SECURITY_GROUP_ID"

# Create parameter group
PARAMETER_GROUP_NAME="${PROJECT_NAME}-${ENVIRONMENT}-redis-params"
print_info "Creating parameter group: $PARAMETER_GROUP_NAME"

if aws elasticache describe-cache-parameter-groups --cache-parameter-group-name "$PARAMETER_GROUP_NAME" &> /dev/null; then
    print_warning "Parameter group already exists"
else
    aws elasticache create-cache-parameter-group \
        --cache-parameter-group-name "$PARAMETER_GROUP_NAME" \
        --cache-parameter-group-family redis7 \
        --description "Parameter group for ${PROJECT_NAME} ${ENVIRONMENT} Redis"

    # Modify parameters
    aws elasticache modify-cache-parameter-group \
        --cache-parameter-group-name "$PARAMETER_GROUP_NAME" \
        --parameter-name-values \
            "ParameterName=timeout,ParameterValue=300" \
            "ParameterName=tcp-keepalive,ParameterValue=300" \
            "ParameterName=maxmemory-policy,ParameterValue=allkeys-lru"

    print_info "Parameter group created"
fi

# Create Redis replication group
print_info "Creating Redis replication group: $REDIS_ID"
print_info "This may take 10-15 minutes..."

CREATE_COMMAND="aws elasticache create-replication-group \
    --replication-group-id $REDIS_ID \
    --replication-group-description 'Redis cluster for ${PROJECT_NAME} ${ENVIRONMENT}' \
    --engine redis \
    --engine-version 7.0 \
    --cache-node-type $NODE_TYPE \
    --num-cache-clusters $NUM_CACHE_NODES \
    --cache-parameter-group-name $PARAMETER_GROUP_NAME \
    --cache-subnet-group-name $SUBNET_GROUP_NAME \
    --security-group-ids $SECURITY_GROUP_ID \
    --snapshot-retention-limit $SNAPSHOT_RETENTION \
    --snapshot-window 03:00-05:00 \
    --preferred-maintenance-window sun:05:00-sun:07:00 \
    --at-rest-encryption-enabled \
    --auto-minor-version-upgrade \
    --tags Key=Environment,Value=$ENVIRONMENT Key=Project,Value=TownCar Key=ManagedBy,Value=Terraform"

if [ "$AUTOMATIC_FAILOVER" = true ]; then
    CREATE_COMMAND="$CREATE_COMMAND --automatic-failover-enabled"
fi

if [ "$MULTI_AZ" = true ]; then
    CREATE_COMMAND="$CREATE_COMMAND --multi-az-enabled"
fi

eval $CREATE_COMMAND

print_info "Redis replication group creation initiated"

# Wait for cluster to be available
print_info "Waiting for Redis cluster to become available..."
sleep 30 # Initial wait before checking

# Poll for status
MAX_ATTEMPTS=60
ATTEMPT=0
while [ $ATTEMPT -lt $MAX_ATTEMPTS ]; do
    STATUS=$(aws elasticache describe-replication-groups \
        --replication-group-id "$REDIS_ID" \
        --query 'ReplicationGroups[0].Status' \
        --output text 2>/dev/null || echo "pending")

    if [ "$STATUS" = "available" ]; then
        break
    fi

    print_info "Current status: $STATUS (attempt $((ATTEMPT+1))/$MAX_ATTEMPTS)"
    sleep 30
    ATTEMPT=$((ATTEMPT+1))
done

if [ $ATTEMPT -eq $MAX_ATTEMPTS ]; then
    print_warning "Timeout waiting for Redis cluster. Check AWS console for status."
    exit 1
fi

# Get endpoint information
ENDPOINT=$(aws elasticache describe-replication-groups \
    --replication-group-id "$REDIS_ID" \
    --query 'ReplicationGroups[0].NodeGroups[0].PrimaryEndpoint.Address' \
    --output text)

PORT=$(aws elasticache describe-replication-groups \
    --replication-group-id "$REDIS_ID" \
    --query 'ReplicationGroups[0].NodeGroups[0].PrimaryEndpoint.Port' \
    --output text)

print_info "Redis cluster is now available!"
print_info "Primary Endpoint: $ENDPOINT:$PORT"

if [ "$NUM_CACHE_NODES" -gt 1 ]; then
    READER_ENDPOINT=$(aws elasticache describe-replication-groups \
        --replication-group-id "$REDIS_ID" \
        --query 'ReplicationGroups[0].NodeGroups[0].ReaderEndpoint.Address' \
        --output text)
    print_info "Reader Endpoint: $READER_ENDPOINT:$PORT"
fi

# Store connection info in Parameter Store
print_info "Storing connection info in Parameter Store..."
aws ssm put-parameter \
    --name "/${PROJECT_NAME}/${ENVIRONMENT}/redis/endpoint" \
    --value "$ENDPOINT" \
    --type String \
    --overwrite \
    --tags Key=Environment,Value="$ENVIRONMENT" Key=Project,Value=TownCar

aws ssm put-parameter \
    --name "/${PROJECT_NAME}/${ENVIRONMENT}/redis/port" \
    --value "$PORT" \
    --type String \
    --overwrite \
    --tags Key=Environment,Value="$ENVIRONMENT" Key=Project,Value=TownCar

print_info "Connection string: redis://$ENDPOINT:$PORT"
print_info "Setup complete!"
