#!/bin/bash

# =========================================
# Security Groups Setup Script
# =========================================
# This script creates security groups for the Town Car application
# Usage: ./setup-security-groups.sh <environment>
# Example: ./setup-security-groups.sh dev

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

print_info "Setting up security groups for environment: $ENVIRONMENT"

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

# Get VPC ID
print_info "Getting VPC information..."
VPC_ID=$(aws ec2 describe-vpcs \
    --filters "Name=tag:Name,Values=${PROJECT_NAME}-${ENVIRONMENT}-vpc" \
    --query 'Vpcs[0].VpcId' \
    --output text)

if [ "$VPC_ID" = "None" ] || [ -z "$VPC_ID" ]; then
    print_error "VPC not found. Please create VPC first."
    exit 1
fi

VPC_CIDR=$(aws ec2 describe-vpcs \
    --vpc-ids "$VPC_ID" \
    --query 'Vpcs[0].CidrBlock' \
    --output text)

print_info "Found VPC: $VPC_ID ($VPC_CIDR)"

# Function to create security group
create_security_group() {
    local sg_name=$1
    local description=$2

    print_info "Creating security group: $sg_name"

    # Check if security group exists
    SG_ID=$(aws ec2 describe-security-groups \
        --filters "Name=group-name,Values=$sg_name" "Name=vpc-id,Values=$VPC_ID" \
        --query 'SecurityGroups[0].GroupId' \
        --output text 2>/dev/null || echo "None")

    if [ "$SG_ID" != "None" ] && [ -n "$SG_ID" ]; then
        print_warning "Security group $sg_name already exists: $SG_ID"
        echo "$SG_ID"
        return
    fi

    SG_ID=$(aws ec2 create-security-group \
        --group-name "$sg_name" \
        --description "$description" \
        --vpc-id "$VPC_ID" \
        --tag-specifications "ResourceType=security-group,Tags=[
            {Key=Name,Value=$sg_name},
            {Key=Environment,Value=$ENVIRONMENT},
            {Key=Project,Value=TownCar}
        ]" \
        --query 'GroupId' \
        --output text)

    print_info "Created security group: $sg_name ($SG_ID)"
    echo "$SG_ID"
}

# Function to add ingress rule
add_ingress_rule() {
    local sg_id=$1
    local protocol=$2
    local port=$3
    local source=$4
    local description=$5

    if [[ $source == sg-* ]]; then
        aws ec2 authorize-security-group-ingress \
            --group-id "$sg_id" \
            --protocol "$protocol" \
            --port "$port" \
            --source-group "$source" \
            --group-owner-id "$(aws sts get-caller-identity --query Account --output text)" 2>/dev/null || true
    else
        aws ec2 authorize-security-group-ingress \
            --group-id "$sg_id" \
            --protocol "$protocol" \
            --port "$port" \
            --cidr "$source" 2>/dev/null || true
    fi
}

# Create ALB Security Group
ALB_SG_ID=$(create_security_group \
    "${PROJECT_NAME}-${ENVIRONMENT}-alb-sg" \
    "Security group for Application Load Balancer")

print_info "Configuring ALB security group rules..."
add_ingress_rule "$ALB_SG_ID" tcp 443 "0.0.0.0/0" "HTTPS from internet"
add_ingress_rule "$ALB_SG_ID" tcp 80 "0.0.0.0/0" "HTTP from internet"

# Create Backend Security Group
BACKEND_SG_ID=$(create_security_group \
    "${PROJECT_NAME}-${ENVIRONMENT}-backend-sg" \
    "Security group for backend application servers")

print_info "Configuring backend security group rules..."
add_ingress_rule "$BACKEND_SG_ID" tcp 3000 "$ALB_SG_ID" "HTTP from ALB"

# Create RDS Security Group
RDS_SG_ID=$(create_security_group \
    "${PROJECT_NAME}-${ENVIRONMENT}-rds-sg" \
    "Security group for RDS PostgreSQL database")

print_info "Configuring RDS security group rules..."
add_ingress_rule "$RDS_SG_ID" tcp 5432 "$BACKEND_SG_ID" "PostgreSQL from backend"

# Create Redis Security Group
REDIS_SG_ID=$(create_security_group \
    "${PROJECT_NAME}-${ENVIRONMENT}-redis-sg" \
    "Security group for ElastiCache Redis")

print_info "Configuring Redis security group rules..."
add_ingress_rule "$REDIS_SG_ID" tcp 6379 "$BACKEND_SG_ID" "Redis from backend"

# Add egress rules for backend (to RDS and Redis)
print_info "Adding egress rules for backend..."
aws ec2 authorize-security-group-egress \
    --group-id "$BACKEND_SG_ID" \
    --ip-permissions \
        IpProtocol=tcp,FromPort=5432,ToPort=5432,UserIdGroupPairs="[{GroupId=$RDS_SG_ID}]" \
        IpProtocol=tcp,FromPort=6379,ToPort=6379,UserIdGroupPairs="[{GroupId=$REDIS_SG_ID}]" \
        IpProtocol=tcp,FromPort=443,ToPort=443,IpRanges="[{CidrIp=0.0.0.0/0}]" \
        IpProtocol=tcp,FromPort=80,ToPort=80,IpRanges="[{CidrIp=0.0.0.0/0}]" 2>/dev/null || true

# Create VPC Endpoints Security Group
ENDPOINTS_SG_ID=$(create_security_group \
    "${PROJECT_NAME}-${ENVIRONMENT}-vpc-endpoints-sg" \
    "Security group for VPC endpoints")

print_info "Configuring VPC endpoints security group rules..."
add_ingress_rule "$ENDPOINTS_SG_ID" tcp 443 "$VPC_CIDR" "HTTPS from VPC"

# Summary
print_info "Security groups setup completed!"
echo ""
echo "========================================="
echo "Security Group IDs:"
echo "========================================="
echo "ALB Security Group:       $ALB_SG_ID"
echo "Backend Security Group:   $BACKEND_SG_ID"
echo "RDS Security Group:       $RDS_SG_ID"
echo "Redis Security Group:     $REDIS_SG_ID"
echo "Endpoints Security Group: $ENDPOINTS_SG_ID"
echo "========================================="

# Display security group details
print_info "Security group details:"
aws ec2 describe-security-groups \
    --group-ids "$ALB_SG_ID" "$BACKEND_SG_ID" "$RDS_SG_ID" "$REDIS_SG_ID" "$ENDPOINTS_SG_ID" \
    --query 'SecurityGroups[*].[GroupName,GroupId,Description]' \
    --output table

print_info "Setup complete!"
