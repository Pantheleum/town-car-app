#!/bin/bash
set -e

echo "🚀 Deploying Town Car Production Infrastructure"
echo "================================================"
echo ""

# Color codes for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if we're in the right directory
if [ ! -d "infrastructure/terraform/environments/prod" ]; then
    echo -e "${RED}Error: infrastructure/terraform/environments/prod directory not found${NC}"
    echo "Please run this script from the project root directory"
    exit 1
fi

# Initialize Terraform
echo -e "${YELLOW}Step 1: Initializing Terraform...${NC}"
cd infrastructure/terraform/environments/prod
terraform init

echo ""
echo -e "${YELLOW}Step 2: Validating Terraform configuration...${NC}"
terraform validate

echo ""
echo -e "${YELLOW}Step 3: Creating deployment plan...${NC}"
terraform plan -out=tfplan

echo ""
echo -e "${YELLOW}========================================${NC}"
echo -e "${YELLOW}REVIEW THE DEPLOYMENT PLAN ABOVE${NC}"
echo -e "${YELLOW}========================================${NC}"
echo ""
echo "This will deploy the following resources:"
echo "  - RDS PostgreSQL (production tier: db.t3.medium)"
echo "  - ElastiCache Redis (production tier: cache.t3.medium)"
echo "  - S3 buckets (uploads, backups, logs)"
echo "  - CloudFront distribution"
echo "  - Security groups and IAM roles"
echo "  - CloudWatch monitoring"
echo "  - VPC and networking components"
echo ""
echo -e "${RED}WARNING: This will incur AWS charges!${NC}"
echo ""
read -p "Press Enter to continue with deployment or Ctrl+C to cancel: "

# Apply the plan
echo ""
echo -e "${YELLOW}Step 4: Applying deployment...${NC}"
terraform apply tfplan

# Output critical information
echo ""
echo -e "${YELLOW}Step 5: Saving deployment outputs...${NC}"
cd ../../../..
terraform output -state=infrastructure/terraform/environments/prod/terraform.tfstate > PRODUCTION_OUTPUTS.txt

echo ""
echo -e "${GREEN}✅ Infrastructure deployed successfully!${NC}"
echo ""
echo "Critical outputs saved to: PRODUCTION_OUTPUTS.txt"
echo ""
echo "Next steps:"
echo "  1. Review PRODUCTION_OUTPUTS.txt for connection details"
echo "  2. Update backend .env.production with these values"
echo "  3. Run database migrations"
echo "  4. Deploy backend application"
echo ""
