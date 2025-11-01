# AWS Account Setup Guide for Town Car Application

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [AWS Account Configuration](#aws-account-configuration)
3. [IAM Users and Roles Setup](#iam-users-and-roles-setup)
4. [Security Best Practices](#security-best-practices)
5. [Access Key Management](#access-key-management)
6. [Initial Infrastructure Setup](#initial-infrastructure-setup)

---

## Prerequisites

Before starting, ensure you have:
- An active AWS account
- Root account access (temporary, for initial setup)
- A secure password manager for storing credentials
- AWS CLI installed on your local machine
- Terraform installed (version 1.5.0 or higher)

---

## AWS Account Configuration

### Step 1: Secure Your Root Account

1. **Enable MFA on Root Account**
   ```
   - Go to AWS Console > IAM > Security Credentials
   - Click "Assign MFA device"
   - Choose Virtual MFA device (use Google Authenticator or Authy)
   - Scan QR code and enter two consecutive codes
   - Save backup codes in secure location
   ```

2. **Set Account Alias**
   ```
   - Go to IAM Dashboard
   - Click "Create" next to Account Alias
   - Enter: town-car-app
   - Use this for sign-in: https://town-car-app.signin.aws.amazon.com/console
   ```

3. **Enable AWS Cost Explorer**
   ```
   - Go to Billing Dashboard
   - Enable Cost Explorer
   - Set up billing alerts for $50, $100, $200 thresholds
   ```

### Step 2: Configure Billing Alerts

1. **Create SNS Topic for Billing Alerts**
   ```bash
   aws sns create-topic --name billing-alerts --region us-east-1
   aws sns subscribe --topic-arn arn:aws:sns:us-east-1:ACCOUNT_ID:billing-alerts \
     --protocol email --notification-endpoint your-email@example.com
   ```

2. **Set Budget Alerts**
   ```
   - Go to AWS Budgets
   - Create Budget > Cost Budget
   - Monthly budget: $200 (adjust based on needs)
   - Alert at 50%, 80%, 100% thresholds
   ```

### Step 3: Enable CloudTrail

1. **Create Trail for Audit Logging**
   ```
   - Go to CloudTrail Console
   - Create trail: town-car-audit-trail
   - Apply to all regions: Yes
   - Create new S3 bucket: town-car-cloudtrail-logs
   - Enable log file validation: Yes
   - Enable CloudWatch Logs: Yes
   ```

---

## IAM Users and Roles Setup

### Administrative Users

#### 1. Create Admin Group

```bash
# Create admin group
aws iam create-group --group-name TownCarAdmins

# Attach administrator policy
aws iam attach-group-policy --group-name TownCarAdmins \
  --policy-arn arn:aws:iam::aws:policy/AdministratorAccess

# Require MFA for sensitive operations
aws iam put-group-policy --group-name TownCarAdmins \
  --policy-name RequireMFA --policy-document file://policies/require-mfa.json
```

#### 2. Create Admin Users

```bash
# Create admin user
aws iam create-user --user-name john.doe

# Add to admin group
aws iam add-user-to-group --user-name john.doe --group-name TownCarAdmins

# Force password reset on first login
aws iam create-login-profile --user-name john.doe \
  --password "TempPassword123!" --password-reset-required
```

### Developer Users

#### 1. Create Developer Group

```bash
# Create developer group
aws iam create-group --group-name TownCarDevelopers

# Attach policies for development
aws iam attach-group-policy --group-name TownCarDevelopers \
  --policy-arn arn:aws:iam::aws:policy/AmazonEC2ReadOnlyAccess

aws iam attach-group-policy --group-name TownCarDevelopers \
  --policy-arn arn:aws:iam::aws:policy/AmazonS3FullAccess

aws iam attach-group-policy --group-name TownCarDevelopers \
  --policy-arn arn:aws:iam::aws:policy/CloudWatchLogsReadOnlyAccess
```

### Service Roles

#### 1. EC2 Role for Backend Application

```bash
# Create role for EC2 instances
aws iam create-role --role-name TownCarBackendRole \
  --assume-role-policy-document file://policies/ec2-trust-policy.json

# Attach policies
aws iam attach-role-policy --role-name TownCarBackendRole \
  --policy-arn arn:aws:iam::aws:policy/AmazonS3FullAccess

aws iam attach-role-policy --role-name TownCarBackendRole \
  --policy-arn arn:aws:iam::aws:policy/CloudWatchAgentServerPolicy

# Create instance profile
aws iam create-instance-profile --instance-profile-name TownCarBackendProfile
aws iam add-role-to-instance-profile --instance-profile-name TownCarBackendProfile \
  --role-name TownCarBackendRole
```

#### 2. Lambda Execution Role

```bash
# Create role for Lambda functions
aws iam create-role --role-name TownCarLambdaRole \
  --assume-role-policy-document file://policies/lambda-trust-policy.json

# Attach policies
aws iam attach-role-policy --role-name TownCarLambdaRole \
  --policy-arn arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole

aws iam attach-role-policy --role-name TownCarLambdaRole \
  --policy-arn arn:aws:iam::aws:policy/AmazonS3ReadOnlyAccess
```

#### 3. RDS Enhanced Monitoring Role

```bash
# Create role for RDS monitoring
aws iam create-role --role-name rds-monitoring-role \
  --assume-role-policy-document file://policies/rds-monitoring-trust-policy.json

aws iam attach-role-policy --role-name rds-monitoring-role \
  --policy-arn arn:aws:iam::aws:policy/service-role/AmazonRDSEnhancedMonitoringRole
```

### CI/CD User

#### Create GitHub Actions User

```bash
# Create user for CI/CD
aws iam create-user --user-name github-actions-towncar

# Attach custom deployment policy
aws iam put-user-policy --user-name github-actions-towncar \
  --policy-name DeploymentPolicy --policy-document file://policies/cicd-policy.json

# Create access keys (store securely in GitHub Secrets)
aws iam create-access-key --user-name github-actions-towncar
```

---

## Security Best Practices

### 1. Password Policy

Configure strong password policy:

```bash
aws iam update-account-password-policy \
  --minimum-password-length 14 \
  --require-symbols \
  --require-numbers \
  --require-uppercase-characters \
  --require-lowercase-characters \
  --allow-users-to-change-password \
  --max-password-age 90 \
  --password-reuse-prevention 5
```

### 2. MFA Enforcement

Require MFA for all users accessing sensitive resources:

**Sample MFA Policy (policies/require-mfa.json):**
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "DenyAllExceptListedIfNoMFA",
      "Effect": "Deny",
      "NotAction": [
        "iam:CreateVirtualMFADevice",
        "iam:EnableMFADevice",
        "iam:GetUser",
        "iam:ListMFADevices",
        "iam:ListVirtualMFADevices",
        "iam:ResyncMFADevice",
        "sts:GetSessionToken"
      ],
      "Resource": "*",
      "Condition": {
        "BoolIfExists": {
          "aws:MultiFactorAuthPresent": "false"
        }
      }
    }
  ]
}
```

### 3. Enable GuardDuty

```bash
# Enable GuardDuty for threat detection
aws guardduty create-detector --enable --region us-east-1
```

### 4. Enable AWS Config

```bash
# Enable AWS Config for compliance monitoring
aws configservice put-configuration-recorder \
  --configuration-recorder name=town-car-config,roleARN=arn:aws:iam::ACCOUNT_ID:role/aws-service-role/config.amazonaws.com/AWSServiceRoleForConfig

aws configservice put-delivery-channel \
  --delivery-channel name=town-car-config-channel,s3BucketName=town-car-config-logs
```

### 5. S3 Security

- Enable versioning on all buckets
- Enable server-side encryption (AES-256 or KMS)
- Block public access by default
- Enable access logging
- Use bucket policies to restrict access

### 6. RDS Security

- Never expose RDS instances to public internet
- Use private subnets only
- Enable encryption at rest
- Enable automatic backups
- Use parameter groups to enforce SSL connections

### 7. Network Security

- Use VPC with private subnets for databases
- Implement Network ACLs for subnet-level security
- Use Security Groups for instance-level security
- Enable VPC Flow Logs for network monitoring
- Use AWS WAF for application layer protection

### 8. Secrets Management

```bash
# Store database credentials in Secrets Manager
aws secretsmanager create-secret \
  --name towncar/prod/db-credentials \
  --description "Production database credentials" \
  --secret-string '{"username":"admin","password":"GENERATED_PASSWORD"}'

# Enable automatic rotation
aws secretsmanager rotate-secret \
  --secret-id towncar/prod/db-credentials \
  --rotation-lambda-arn arn:aws:lambda:us-east-1:ACCOUNT_ID:function:RotateRDSPassword \
  --rotation-rules AutomaticallyAfterDays=30
```

---

## Access Key Management

### Best Practices

1. **Never commit access keys to version control**
2. **Rotate access keys every 90 days**
3. **Use IAM roles instead of access keys when possible**
4. **Store keys securely using AWS Secrets Manager or Parameter Store**
5. **Monitor access key usage with CloudWatch**

### Creating Access Keys

```bash
# Create access key for a user
aws iam create-access-key --user-name developer-name

# Output will include AccessKeyId and SecretAccessKey
# Store these securely immediately
```

### Rotating Access Keys

```bash
# List existing keys
aws iam list-access-keys --user-name developer-name

# Create new key
aws iam create-access-key --user-name developer-name

# Update applications to use new key
# Test thoroughly

# Deactivate old key
aws iam update-access-key --user-name developer-name \
  --access-key-id OLD_KEY_ID --status Inactive

# After confirming everything works, delete old key
aws iam delete-access-key --user-name developer-name \
  --access-key-id OLD_KEY_ID
```

### AWS CLI Configuration

```bash
# Configure AWS CLI with named profiles
aws configure --profile towncar-dev
# Enter Access Key ID
# Enter Secret Access Key
# Enter region: us-east-1
# Enter output format: json

aws configure --profile towncar-staging
aws configure --profile towncar-prod
```

**~/.aws/credentials:**
```ini
[towncar-dev]
aws_access_key_id = AKIAXXXXXXXXXXXXXXXX
aws_secret_access_key = xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx

[towncar-staging]
aws_access_key_id = AKIAXXXXXXXXXXXXXXXX
aws_secret_access_key = xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx

[towncar-prod]
aws_access_key_id = AKIAXXXXXXXXXXXXXXXX
aws_secret_access_key = xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

**~/.aws/config:**
```ini
[profile towncar-dev]
region = us-east-1
output = json

[profile towncar-staging]
region = us-east-1
output = json

[profile towncar-prod]
region = us-east-1
output = json
```

---

## Initial Infrastructure Setup

### Step 1: Prepare Terraform Backend

```bash
# Create S3 bucket for Terraform state
aws s3api create-bucket \
  --bucket town-car-terraform-state \
  --region us-east-1

# Enable versioning
aws s3api put-bucket-versioning \
  --bucket town-car-terraform-state \
  --versioning-configuration Status=Enabled

# Enable encryption
aws s3api put-bucket-encryption \
  --bucket town-car-terraform-state \
  --server-side-encryption-configuration '{
    "Rules": [{
      "ApplyServerSideEncryptionByDefault": {
        "SSEAlgorithm": "AES256"
      }
    }]
  }'

# Create DynamoDB table for state locking
aws dynamodb create-table \
  --table-name town-car-terraform-locks \
  --attribute-definitions AttributeName=LockID,AttributeType=S \
  --key-schema AttributeName=LockID,KeyType=HASH \
  --provisioned-throughput ReadCapacityUnits=5,WriteCapacityUnits=5
```

### Step 2: Initialize Terraform

```bash
cd infrastructure/terraform/environments/dev
terraform init
terraform plan
# Review the plan carefully
terraform apply
```

### Step 3: Verify Infrastructure

```bash
# Check S3 buckets
aws s3 ls

# Check RDS instances
aws rds describe-db-instances

# Check VPC
aws ec2 describe-vpcs

# Check Security Groups
aws ec2 describe-security-groups
```

---

## IAM Policy Templates

### EC2 Trust Policy (policies/ec2-trust-policy.json)

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "Service": "ec2.amazonaws.com"
      },
      "Action": "sts:AssumeRole"
    }
  ]
}
```

### Lambda Trust Policy (policies/lambda-trust-policy.json)

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "Service": "lambda.amazonaws.com"
      },
      "Action": "sts:AssumeRole"
    }
  ]
}
```

### RDS Monitoring Trust Policy (policies/rds-monitoring-trust-policy.json)

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "Service": "monitoring.rds.amazonaws.com"
      },
      "Action": "sts:AssumeRole"
    }
  ]
}
```

### CI/CD Deployment Policy (policies/cicd-policy.json)

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "S3DeploymentAccess",
      "Effect": "Allow",
      "Action": [
        "s3:PutObject",
        "s3:GetObject",
        "s3:ListBucket",
        "s3:DeleteObject"
      ],
      "Resource": [
        "arn:aws:s3:::town-car-storage-*",
        "arn:aws:s3:::town-car-storage-*/*"
      ]
    },
    {
      "Sid": "CloudFrontInvalidation",
      "Effect": "Allow",
      "Action": [
        "cloudfront:CreateInvalidation",
        "cloudfront:GetInvalidation",
        "cloudfront:ListInvalidations"
      ],
      "Resource": "*"
    },
    {
      "Sid": "ECRAccess",
      "Effect": "Allow",
      "Action": [
        "ecr:GetAuthorizationToken",
        "ecr:BatchCheckLayerAvailability",
        "ecr:GetDownloadUrlForLayer",
        "ecr:BatchGetImage",
        "ecr:PutImage",
        "ecr:InitiateLayerUpload",
        "ecr:UploadLayerPart",
        "ecr:CompleteLayerUpload"
      ],
      "Resource": "*"
    },
    {
      "Sid": "ECSDeployment",
      "Effect": "Allow",
      "Action": [
        "ecs:UpdateService",
        "ecs:DescribeServices",
        "ecs:DescribeTaskDefinition",
        "ecs:RegisterTaskDefinition"
      ],
      "Resource": "*"
    }
  ]
}
```

---

## Troubleshooting

### Common Issues

1. **Permission Denied Errors**
   - Verify IAM policies are attached correctly
   - Check for MFA requirements
   - Ensure credentials are not expired

2. **Access Key Not Working**
   - Verify key is active: `aws iam list-access-keys --user-name USERNAME`
   - Check AWS CLI configuration: `aws configure list`
   - Try refreshing credentials

3. **Terraform State Lock**
   - Check DynamoDB table for stuck locks
   - Force unlock if necessary: `terraform force-unlock LOCK_ID`

4. **Resource Limits**
   - Check service quotas: `aws service-quotas list-service-quotas --service-code SERVICE_CODE`
   - Request limit increases if needed

---

## Next Steps

1. Review and customize all IAM policies for your specific needs
2. Set up monitoring and alerting (CloudWatch, SNS)
3. Configure automated backups for critical resources
4. Implement disaster recovery procedures
5. Document runbooks for common operations
6. Schedule regular security audits
7. Set up AWS Systems Manager for secure access to instances

---

## Security Checklist

- [ ] Root account MFA enabled
- [ ] Strong password policy configured
- [ ] All users have MFA enabled
- [ ] CloudTrail logging enabled
- [ ] GuardDuty enabled
- [ ] AWS Config enabled
- [ ] Billing alerts configured
- [ ] Access keys rotated regularly
- [ ] Least privilege principle applied to all IAM policies
- [ ] Secrets stored in Secrets Manager/Parameter Store
- [ ] S3 buckets encrypted and versioned
- [ ] RDS instances in private subnets
- [ ] Security groups follow least privilege
- [ ] VPC Flow Logs enabled
- [ ] Regular security audits scheduled

---

## Contact Information

**AWS Support:**
- Documentation: https://docs.aws.amazon.com/
- Support Center: https://console.aws.amazon.com/support/

**Emergency Contacts:**
- AWS Security: aws-security@amazon.com
- Infrastructure Team: devops@towncar.com

---

*Last Updated: October 30, 2025*
*Version: 1.0*
