# Town Car Infrastructure Documentation

## Overview

This directory contains the Infrastructure as Code (IaC) for the Town Car mobile application using Terraform. The infrastructure is organized into reusable modules and environment-specific configurations.

## Directory Structure

```
infrastructure/
├── terraform/
│   ├── main.tf                 # Root module configuration
│   ├── variables.tf            # Global variables
│   ├── outputs.tf              # Global outputs
│   ├── modules.tf              # Module declarations
│   │
│   ├── modules/                # Reusable Terraform modules
│   │   ├── vpc/                # VPC and networking
│   │   ├── rds/                # PostgreSQL database
│   │   ├── s3/                 # S3 storage buckets
│   │   ├── security-groups/    # Security group configurations
│   │   ├── elasticache/        # Redis cache
│   │   └── cloudfront/         # CDN distribution
│   │
│   └── environments/           # Environment-specific configs
│       ├── dev/
│       │   ├── backend.tf      # Backend configuration
│       │   └── terraform.tfvars # Dev variables
│       ├── staging/
│       │   ├── backend.tf
│       │   └── terraform.tfvars
│       └── prod/
│           ├── backend.tf
│           └── terraform.tfvars
```

## Prerequisites

1. **AWS Account:** Active AWS account with appropriate permissions
2. **AWS CLI:** Installed and configured
   ```bash
   aws --version
   aws configure
   ```
3. **Terraform:** Version 1.5.0 or higher
   ```bash
   terraform --version
   ```
4. **Git:** For version control

## Initial Setup

### 1. Create Terraform Backend

Before deploying any infrastructure, create the S3 bucket and DynamoDB table for Terraform state:

```bash
cd scripts/aws
chmod +x setup-terraform-backend.sh
./setup-terraform-backend.sh
```

This creates:
- S3 bucket: `town-car-terraform-state`
- DynamoDB table: `town-car-terraform-locks`

### 2. Configure AWS Credentials

Set up AWS CLI profiles for each environment:

```bash
aws configure --profile towncar-dev
aws configure --profile towncar-staging
aws configure --profile towncar-prod
```

## Deployment

### Development Environment

```bash
cd infrastructure/terraform/environments/dev

# Initialize Terraform
terraform init

# Review planned changes
terraform plan

# Apply changes
terraform apply

# View outputs
terraform output
```

### Staging Environment

```bash
cd infrastructure/terraform/environments/staging
terraform init
terraform plan
terraform apply
```

### Production Environment

```bash
cd infrastructure/terraform/environments/prod
terraform init
terraform plan

# Review carefully before applying to production!
terraform apply
```

## Module Documentation

### VPC Module

Creates a complete VPC with:
- Public, private, and database subnets across multiple AZs
- Internet Gateway and NAT Gateways
- Route tables and associations
- VPC Flow Logs
- Network ACLs

**Inputs:**
- `vpc_cidr`: CIDR block for VPC
- `availability_zones`: List of AZs
- `public_subnet_cidrs`: Public subnet CIDR blocks
- `private_subnet_cidrs`: Private subnet CIDR blocks
- `database_subnet_cidrs`: Database subnet CIDR blocks

**Outputs:**
- `vpc_id`: VPC ID
- `public_subnet_ids`: Public subnet IDs
- `private_subnet_ids`: Private subnet IDs
- `database_subnet_ids`: Database subnet IDs

### RDS Module

Creates PostgreSQL database with:
- Automated backups
- Multi-AZ deployment (prod)
- Enhanced monitoring
- Encryption at rest
- CloudWatch logs

**Inputs:**
- `db_instance_class`: Instance type (e.g., db.t3.micro)
- `db_allocated_storage`: Storage size in GB
- `db_multi_az`: Enable Multi-AZ
- `db_backup_retention_period`: Backup retention days

**Outputs:**
- `db_endpoint`: Database endpoint
- `db_name`: Database name
- `db_secret_arn`: Secrets Manager ARN

### ElastiCache Module

Creates Redis cluster with:
- Automatic failover (staging/prod)
- Multi-AZ (staging/prod)
- Encryption at rest
- Automated backups

**Inputs:**
- `redis_node_type`: Node type (e.g., cache.t3.micro)
- `redis_num_cache_nodes`: Number of nodes
- `redis_parameter_group_family`: Redis version family

**Outputs:**
- `redis_endpoint`: Primary endpoint
- `redis_port`: Connection port

### S3 Module

Creates S3 buckets with:
- Versioning
- Encryption
- Lifecycle policies
- CORS configuration
- Access logging

**Inputs:**
- `enable_versioning`: Enable versioning
- `lifecycle_transition_days`: Days before IA transition

**Outputs:**
- `bucket_name`: Bucket name
- `bucket_arn`: Bucket ARN

### CloudFront Module

Creates CDN distribution with:
- Origin Access Control
- Cache behaviors
- SSL/TLS encryption
- Custom error pages

**Inputs:**
- `s3_bucket_domain`: Origin bucket domain
- `price_class`: CloudFront price class
- `domain_aliases`: Custom domains

**Outputs:**
- `distribution_id`: CloudFront distribution ID
- `domain_name`: CloudFront domain

### Security Groups Module

Creates security groups for:
- Application Load Balancer
- Backend application
- RDS database
- ElastiCache Redis
- VPC endpoints

**Inputs:**
- `vpc_id`: VPC ID
- `vpc_cidr`: VPC CIDR block

**Outputs:**
- `alb_sg_id`: ALB security group ID
- `backend_sg_id`: Backend security group ID
- `rds_sg_id`: RDS security group ID
- `redis_sg_id`: Redis security group ID

## Environment Configurations

### Development (dev)

**Purpose:** Development and testing

**Resources:**
- VPC: 10.0.0.0/16, 2 AZs
- RDS: db.t3.micro, 20GB, no Multi-AZ
- Redis: cache.t3.micro, 1 node
- S3: Standard storage
- CloudFront: Disabled

**Cost:** ~$88/month

### Staging (staging)

**Purpose:** Pre-production testing

**Resources:**
- VPC: 10.1.0.0/16, 3 AZs
- RDS: db.t3.small, 50GB, no Multi-AZ
- Redis: cache.t3.small, 2 nodes with failover
- S3: Standard storage
- CloudFront: Enabled

**Cost:** ~$260/month

### Production (prod)

**Purpose:** Live application

**Resources:**
- VPC: 10.2.0.0/16, 3 AZs
- RDS: db.t3.medium, 100GB, Multi-AZ
- Redis: cache.t3.medium, 3 nodes with failover
- S3: Standard storage with lifecycle
- CloudFront: Enabled with global distribution

**Cost:** ~$702/month

## Common Operations

### View Current State

```bash
terraform show
```

### List Resources

```bash
terraform state list
```

### Retrieve Specific Output

```bash
terraform output rds_endpoint
terraform output -json
```

### Import Existing Resource

```bash
terraform import module.rds.aws_db_instance.main db-instance-id
```

### Refresh State

```bash
terraform refresh
```

### Destroy Environment

**WARNING:** This will delete all infrastructure!

```bash
# Development only
terraform destroy -auto-approve

# Staging/Production - manual confirmation required
terraform destroy
```

## Terraform Best Practices

1. **Always run `terraform plan` before `apply`**
2. **Never commit sensitive data** (use variables and Secrets Manager)
3. **Use workspaces or separate backends** for environments
4. **Tag all resources** for cost tracking
5. **Enable state locking** with DynamoDB
6. **Store state remotely** in S3
7. **Use modules** for reusability
8. **Version your Terraform code** in Git
9. **Document changes** in commit messages
10. **Test in dev before deploying to prod**

## Troubleshooting

### Error: State Lock

If Terraform state is locked:

```bash
# View lock info
terraform force-unlock <LOCK_ID>

# Or check DynamoDB table
aws dynamodb scan --table-name town-car-terraform-locks
```

### Error: Backend Initialization

If backend initialization fails:

```bash
# Reconfigure backend
terraform init -reconfigure

# Migrate state
terraform init -migrate-state
```

### Error: Resource Already Exists

If resources already exist:

```bash
# Import existing resource
terraform import <resource_type>.<name> <resource_id>

# Or remove from state
terraform state rm <resource_type>.<name>
```

### Error: Provider Version

If provider version conflicts:

```bash
# Upgrade providers
terraform init -upgrade

# Lock provider versions
terraform providers lock
```

## Security Considerations

1. **State Files contain sensitive data:**
   - Encrypt S3 bucket
   - Enable versioning
   - Restrict access with IAM

2. **Use Secrets Manager for credentials:**
   - Never hardcode passwords
   - Use random_password resource
   - Store in Secrets Manager

3. **Follow least privilege:**
   - Minimize IAM permissions
   - Use service roles
   - Implement security groups properly

4. **Enable logging:**
   - VPC Flow Logs
   - CloudTrail
   - CloudWatch Logs

5. **Regular audits:**
   - Review IAM policies
   - Check security groups
   - Validate encryption settings

## Maintenance

### Regular Tasks

**Daily:**
- Monitor CloudWatch alarms
- Check backup success

**Weekly:**
- Review cost reports
- Check resource utilization
- Review security alerts

**Monthly:**
- Update Terraform providers
- Review and update IAM policies
- Test disaster recovery
- Optimize costs

### Updates

To update Terraform modules:

```bash
# Update providers
terraform init -upgrade

# Update modules
terraform get -update

# Plan changes
terraform plan

# Apply updates
terraform apply
```

## Cost Management

### View Costs

```bash
# Using AWS CLI
aws ce get-cost-and-usage \
  --time-period Start=2025-10-01,End=2025-10-31 \
  --granularity MONTHLY \
  --metrics BlendedCost
```

### Cost Tags

All resources are tagged with:
- `Environment`: dev/staging/prod
- `Project`: TownCar
- `ManagedBy`: Terraform
- `Owner`: DevOps Team

Use these tags in AWS Cost Explorer for detailed cost analysis.

## Support

### Documentation
- [Terraform AWS Provider](https://registry.terraform.io/providers/hashicorp/aws/latest/docs)
- [AWS Documentation](https://docs.aws.amazon.com/)
- Project Wiki: [Internal Link]

### Contacts
- DevOps Team: devops@towncar.com
- Infrastructure Lead: infra-lead@towncar.com
- Emergency: On-call rotation

## Contributing

1. Create a feature branch
2. Make changes
3. Test in dev environment
4. Submit pull request
5. Get approval from DevOps team
6. Merge to main

## License

Internal use only - Town Car Project

---

*Last Updated: October 30, 2025*
*Version: 1.0*
