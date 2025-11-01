# Production Infrastructure Setup Guide

**Project:** Town Car Application
**Version:** 1.0.0
**Last Updated:** 2025-10-30
**Status:** Production Ready

---

## Table of Contents

1. [Overview](#overview)
2. [Prerequisites](#prerequisites)
3. [Infrastructure Architecture](#infrastructure-architecture)
4. [Step-by-Step Setup](#step-by-step-setup)
5. [AWS Resources](#aws-resources)
6. [Database Configuration](#database-configuration)
7. [Application Deployment](#application-deployment)
8. [Domain & SSL Configuration](#domain--ssl-configuration)
9. [Mobile App Deployment](#mobile-app-deployment)
10. [Monitoring Setup](#monitoring-setup)
11. [Final Verification](#final-verification)
12. [Cost Estimation](#cost-estimation)
13. [Troubleshooting](#troubleshooting)

---

## Overview

This guide provides comprehensive instructions for setting up the production infrastructure for the Town Car application. The infrastructure is designed for high availability, scalability, and security.

### Infrastructure Goals

- **High Availability:** 99.9% uptime SLA
- **Scalability:** Auto-scaling based on load
- **Security:** Industry-standard security practices
- **Performance:** < 200ms average API response time
- **Disaster Recovery:** RPO < 5 minutes, RTO < 1 hour

---

## Prerequisites

### Required Accounts

- [ ] AWS Account with admin access
- [ ] Domain name registered (e.g., towncar.com)
- [ ] GitHub account for CI/CD
- [ ] Stripe account (production mode)
- [ ] Firebase project (production)
- [ ] Twilio account (production)
- [ ] SendGrid account (production)
- [ ] Sentry account for error tracking

### Required Tools

```bash
# Check installed tools
node --version      # >= 18.0.0
npm --version       # >= 9.0.0
aws --version       # AWS CLI v2
psql --version      # PostgreSQL client
terraform --version # >= 1.0.0 (optional)
docker --version    # >= 20.10.0 (optional)
kubectl version     # For Kubernetes (optional)
```

### Access Requirements

- AWS IAM user with Administrator access
- SSH key pair for server access
- SSL certificate for domain
- API keys for all third-party services

---

## Infrastructure Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Internet                              │
└───────────────────┬─────────────────────────────────────────┘
                    │
        ┌───────────▼────────────┐
        │   Route 53 (DNS)       │
        │   towncar.com          │
        └───────────┬────────────┘
                    │
        ┌───────────▼────────────┐
        │   CloudFront (CDN)     │
        │   + WAF                │
        └───────────┬────────────┘
                    │
        ┌───────────▼────────────┐
        │   Load Balancer        │
        │   (Application LB)     │
        └───────────┬────────────┘
                    │
    ┌───────────────┴───────────────┐
    │                               │
┌───▼────────┐              ┌──────▼─────┐
│  EC2/ECS   │              │  EC2/ECS   │
│  API Server│              │  API Server│
│  (Primary) │              │  (Standby) │
└───┬────────┘              └──────┬─────┘
    │                              │
    └──────────┬───────────────────┘
               │
    ┌──────────┴──────────┐
    │                     │
┌───▼────────┐    ┌──────▼─────────┐
│    RDS     │    │  ElastiCache   │
│ PostgreSQL │    │     Redis      │
│  (Primary) │    │   (Cluster)    │
└────┬───────┘    └────────────────┘
     │
┌────▼───────┐
│    RDS     │
│ PostgreSQL │
│  (Replica) │
└────────────┘
```

### Network Architecture

```
VPC: 10.0.0.0/16
├── Public Subnet 1:  10.0.1.0/24 (us-east-1a)
│   └── NAT Gateway, Load Balancer
├── Public Subnet 2:  10.0.2.0/24 (us-east-1b)
│   └── NAT Gateway, Load Balancer
├── Private Subnet 1: 10.0.11.0/24 (us-east-1a)
│   └── EC2/ECS Instances
├── Private Subnet 2: 10.0.12.0/24 (us-east-1b)
│   └── EC2/ECS Instances
├── Database Subnet 1: 10.0.21.0/24 (us-east-1a)
│   └── RDS Primary
└── Database Subnet 2: 10.0.22.0/24 (us-east-1b)
    └── RDS Replica
```

---

## Step-by-Step Setup

### Step 1: AWS Account Configuration

#### 1.1 Create IAM User for Deployment

```bash
# Create IAM user
aws iam create-user --user-name towncar-deploy

# Attach policies
aws iam attach-user-policy \
  --user-name towncar-deploy \
  --policy-arn arn:aws:iam::aws:policy/AdministratorAccess

# Create access keys
aws iam create-access-key --user-name towncar-deploy

# Configure AWS CLI
aws configure
# Enter Access Key ID
# Enter Secret Access Key
# Default region: us-east-1
# Default output: json
```

#### 1.2 Enable Required AWS Services

- EC2 or ECS
- RDS (PostgreSQL)
- ElastiCache (Redis)
- S3
- CloudFront
- Route 53
- Certificate Manager
- CloudWatch
- Systems Manager (Parameter Store)

### Step 2: Infrastructure Provisioning with Terraform

#### 2.1 Initialize Terraform

```bash
cd infrastructure/terraform/environments/prod

# Initialize Terraform
terraform init

# Validate configuration
terraform validate
```

#### 2.2 Configure Variables

Create `terraform.tfvars`:

```hcl
# General
environment = "production"
region      = "us-east-1"
project     = "towncar"

# Network
vpc_cidr = "10.0.0.0/16"
availability_zones = ["us-east-1a", "us-east-1b"]

# Compute
instance_type = "t3.medium"
min_instances = 2
max_instances = 10

# Database
db_instance_class = "db.t3.medium"
db_allocated_storage = 100
db_name = "towncar_prod"
db_username = "towncar_admin"
# db_password will be generated

# Redis
redis_node_type = "cache.t3.medium"
redis_num_cache_nodes = 2

# S3
s3_bucket_name = "towncar-storage-prod"
s3_backup_bucket = "towncar-backups-prod"

# Domain
domain_name = "towncar.com"
api_subdomain = "api"
admin_subdomain = "admin"

# Tags
tags = {
  Project     = "TownCar"
  Environment = "Production"
  ManagedBy   = "Terraform"
}
```

#### 2.3 Plan and Apply

```bash
# Review planned changes
terraform plan -out=tfplan

# Apply changes (this will create all resources)
terraform apply tfplan

# Save outputs
terraform output > outputs.txt
```

**Expected Resources Created:**

- VPC with public and private subnets
- Internet Gateway
- NAT Gateways (2)
- Route Tables
- Security Groups
- Application Load Balancer
- Target Groups
- EC2 instances or ECS cluster
- RDS PostgreSQL instance (primary + read replica)
- ElastiCache Redis cluster
- S3 buckets (3)
- CloudFront distribution
- Route 53 hosted zone and records
- ACM SSL certificate
- IAM roles and policies
- CloudWatch log groups
- Parameter Store entries

**Estimated Time:** 15-20 minutes

---

### Step 3: Database Configuration

#### 3.1 Retrieve Database Credentials

```bash
# Get database endpoint
aws rds describe-db-instances \
  --db-instance-identifier towncar-prod-db \
  --query 'DBInstances[0].Endpoint.Address' \
  --output text

# Get password from Parameter Store
aws ssm get-parameter \
  --name /towncar/prod/database/password \
  --with-decryption \
  --query 'Parameter.Value' \
  --output text
```

#### 3.2 Connect to Database

```bash
# Set environment variable
export DATABASE_URL="postgresql://towncar_admin:PASSWORD@endpoint:5432/towncar_prod"

# Test connection
psql "$DATABASE_URL" -c "SELECT version();"
```

#### 3.3 Run Database Migrations

```bash
cd town-car-backend

# Generate Prisma Client
npx prisma generate

# Run migrations
npx prisma migrate deploy

# Verify migrations
psql "$DATABASE_URL" -c "SELECT * FROM _prisma_migrations ORDER BY finished_at DESC LIMIT 5;"
```

#### 3.4 Seed Initial Data (Optional)

```bash
# Run seed script
npx prisma db seed

# Verify data
psql "$DATABASE_URL" -c "SELECT COUNT(*) FROM users;"
```

#### 3.5 Configure Database Backups

```bash
# Enable automated backups (already configured in Terraform)
aws rds modify-db-instance \
  --db-instance-identifier towncar-prod-db \
  --backup-retention-period 7 \
  --preferred-backup-window "02:00-03:00" \
  --apply-immediately

# Create manual snapshot
aws rds create-db-snapshot \
  --db-instance-identifier towncar-prod-db \
  --db-snapshot-identifier towncar-prod-initial-$(date +%Y%m%d)
```

---

### Step 4: Application Deployment

#### Option A: Deploy with EC2 + PM2

##### 4.1 Connect to EC2 Instance

```bash
# Get instance public IP
INSTANCE_IP=$(aws ec2 describe-instances \
  --filters "Name=tag:Name,Values=towncar-prod-api" \
  --query 'Reservations[0].Instances[0].PublicIpAddress' \
  --output text)

# SSH into instance
ssh -i ~/.ssh/towncar-prod.pem ubuntu@$INSTANCE_IP
```

##### 4.2 Setup Application

```bash
# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PM2
sudo npm install -g pm2

# Clone repository
git clone https://github.com/your-org/town-car-backend.git
cd town-car-backend

# Install dependencies
npm ci --production

# Copy environment variables
cat > .env.production << 'EOF'
# Paste contents from .env.production
EOF

# Start application with PM2
pm2 start src/server.js --name towncar-api --env production

# Configure PM2 startup
pm2 startup
pm2 save

# View logs
pm2 logs towncar-api
```

#### Option B: Deploy with Docker

##### 4.1 Build Docker Image

```bash
cd town-car-backend

# Build image
docker build -t towncar-api:1.0.0 -t towncar-api:latest .

# Tag for ECR
docker tag towncar-api:latest ${AWS_ACCOUNT_ID}.dkr.ecr.us-east-1.amazonaws.com/towncar-api:latest

# Push to ECR
aws ecr get-login-password --region us-east-1 | \
  docker login --username AWS --password-stdin ${AWS_ACCOUNT_ID}.dkr.ecr.us-east-1.amazonaws.com
docker push ${AWS_ACCOUNT_ID}.dkr.ecr.us-east-1.amazonaws.com/towncar-api:latest
```

##### 4.2 Deploy Container

```bash
# Run container
docker run -d \
  --name towncar-api \
  -p 5000:5000 \
  --env-file .env.production \
  --restart unless-stopped \
  --log-driver awslogs \
  --log-opt awslogs-region=us-east-1 \
  --log-opt awslogs-group=/aws/towncar/api \
  towncar-api:latest

# Check logs
docker logs -f towncar-api
```

#### Option C: Deploy with Kubernetes (EKS)

##### 4.1 Configure kubectl

```bash
# Update kubeconfig
aws eks update-kubeconfig \
  --region us-east-1 \
  --name towncar-prod-cluster

# Verify connection
kubectl cluster-info
```

##### 4.2 Create Kubernetes Secrets

```bash
# Create secret from .env.production
kubectl create secret generic towncar-api-secrets \
  --from-env-file=.env.production \
  --namespace=production
```

##### 4.3 Deploy Application

```bash
# Apply Kubernetes manifests
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/deployment.yaml
kubectl apply -f k8s/service.yaml
kubectl apply -f k8s/ingress.yaml

# Check deployment status
kubectl get pods -n production
kubectl get services -n production

# View logs
kubectl logs -f deployment/towncar-api -n production
```

---

### Step 5: Domain & SSL Configuration

#### 5.1 Configure Domain in Route 53

```bash
# Get hosted zone ID
HOSTED_ZONE_ID=$(aws route53 list-hosted-zones \
  --query "HostedZones[?Name=='towncar.com.'].Id" \
  --output text | cut -d'/' -f3)

# Get Load Balancer DNS
LB_DNS=$(aws elbv2 describe-load-balancers \
  --names towncar-prod-lb \
  --query 'LoadBalancers[0].DNSName' \
  --output text)

# Update DNS records (already created by Terraform)
echo "DNS records configured:"
aws route53 list-resource-record-sets \
  --hosted-zone-id $HOSTED_ZONE_ID \
  --query "ResourceRecordSets[?Type=='A']"
```

#### 5.2 Configure SSL Certificate

```bash
# Request certificate (if not using Terraform)
aws acm request-certificate \
  --domain-name towncar.com \
  --subject-alternative-names "*.towncar.com" \
  --validation-method DNS \
  --region us-east-1

# Get certificate ARN
CERT_ARN=$(aws acm list-certificates \
  --query "CertificateSummaryList[?DomainName=='towncar.com'].CertificateArn" \
  --output text)

# Verify certificate status
aws acm describe-certificate \
  --certificate-arn $CERT_ARN \
  --query 'Certificate.Status' \
  --output text
```

#### 5.3 Configure CloudFront

```bash
# CloudFront distribution is created by Terraform
# Get distribution details
aws cloudfront list-distributions \
  --query "DistributionList.Items[?Comment=='TownCar Production'].{Id:Id,Domain:DomainName,Status:Status}"

# Update configuration if needed
# CloudFront console: https://console.aws.amazon.com/cloudfront
```

#### 5.4 Configure WAF (Web Application Firewall)

```bash
# Create WAF web ACL
aws wafv2 create-web-acl \
  --name towncar-prod-waf \
  --scope CLOUDFRONT \
  --default-action Allow={} \
  --rules file://waf-rules.json \
  --region us-east-1

# Associate with CloudFront
aws wafv2 associate-web-acl \
  --web-acl-arn $WAF_ARN \
  --resource-arn $CLOUDFRONT_ARN
```

---

### Step 6: Mobile App Deployment

#### 6.1 Update Mobile App Configuration

Update API endpoints in mobile apps:

**Customer App** (`lib/core/config/api_config.dart`):
```dart
class ApiConfig {
  static const String baseUrl = 'https://api.towncar.com/api/v1';
  static const String environment = 'production';
}
```

**Admin App** (`lib/core/config/api_config.dart`):
```dart
class ApiConfig {
  static const String baseUrl = 'https://api.towncar.com/api/v1';
  static const String environment = 'production';
}
```

#### 6.2 Build Mobile Apps

```bash
# Run deployment script
./scripts/deploy-mobile.sh all all

# This will build:
# - Customer App (Android APK + AAB)
# - Customer App (iOS)
# - Admin App (Android APK + AAB)
# - Admin App (iOS)
```

#### 6.3 Deploy to Google Play Store

1. **Open Google Play Console**: https://play.google.com/console
2. **Create/Update App Listing**
3. **Upload AAB Files**:
   - Upload `customer-app-1.0.0.aab`
   - Upload `admin-app-1.0.0.aab`
4. **Fill Release Notes**
5. **Submit for Review**

**Timeline:** 1-3 days for review

#### 6.4 Deploy to Apple App Store

1. **Open Xcode**
2. **Archive Customer App**:
   ```bash
   cd town-car-customer-app
   open ios/Runner.xcworkspace
   ```
   - Product > Archive
   - Upload to App Store Connect

3. **Archive Admin App**:
   ```bash
   cd town-car-admin-app
   open ios/Runner.xcworkspace
   ```
   - Product > Archive
   - Upload to App Store Connect

4. **Complete App Store Connect**:
   - Fill app information
   - Add screenshots
   - Write description
   - Submit for review

**Timeline:** 1-3 days for review

---

### Step 7: Monitoring Setup

#### 7.1 Configure CloudWatch

```bash
# Create log groups (already created by Terraform)
aws logs create-log-group --log-group-name /aws/towncar/api
aws logs create-log-group --log-group-name /aws/towncar/errors

# Set retention
aws logs put-retention-policy \
  --log-group-name /aws/towncar/api \
  --retention-in-days 30

# Create CloudWatch Dashboard
aws cloudwatch put-dashboard \
  --dashboard-name TownCarProduction \
  --dashboard-body file://cloudwatch-dashboard.json
```

#### 7.2 Create CloudWatch Alarms

```bash
# API Response Time Alarm
aws cloudwatch put-metric-alarm \
  --alarm-name towncar-api-response-time \
  --alarm-description "API response time > 500ms" \
  --metric-name ResponseTime \
  --namespace TownCar \
  --statistic Average \
  --period 300 \
  --evaluation-periods 2 \
  --threshold 500 \
  --comparison-operator GreaterThanThreshold \
  --alarm-actions $SNS_TOPIC_ARN

# Error Rate Alarm
aws cloudwatch put-metric-alarm \
  --alarm-name towncar-api-error-rate \
  --alarm-description "API error rate > 1%" \
  --metric-name ErrorRate \
  --namespace TownCar \
  --statistic Average \
  --period 300 \
  --evaluation-periods 2 \
  --threshold 1 \
  --comparison-operator GreaterThanThreshold \
  --alarm-actions $SNS_TOPIC_ARN

# Database Connection Alarm
aws cloudwatch put-metric-alarm \
  --alarm-name towncar-db-connections \
  --alarm-description "Database connections > 80%" \
  --metric-name DatabaseConnections \
  --namespace AWS/RDS \
  --statistic Average \
  --period 300 \
  --evaluation-periods 2 \
  --threshold 80 \
  --comparison-operator GreaterThanThreshold \
  --alarm-actions $SNS_TOPIC_ARN
```

#### 7.3 Configure Sentry

```bash
# Install Sentry SDK (already in dependencies)
npm install @sentry/node @sentry/integrations

# Configure in application
# See: src/config/sentry.js
```

#### 7.4 Setup Uptime Monitoring

Options:
- **Pingdom**: https://www.pingdom.com
- **UptimeRobot**: https://uptimerobot.com
- **StatusCake**: https://www.statuscake.com

Configure monitors for:
- API health endpoint: https://api.towncar.com/health
- Website: https://towncar.com
- Admin panel: https://admin.towncar.com

---

### Step 8: Final Verification

#### 8.1 API Health Check

```bash
# Test API health endpoint
curl https://api.towncar.com/health

# Expected response:
# {
#   "status": "ok",
#   "timestamp": "2025-10-30T12:00:00.000Z",
#   "version": "1.0.0",
#   "environment": "production"
# }
```

#### 8.2 Test Critical Endpoints

```bash
# Test authentication
curl -X POST https://api.towncar.com/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"phone":"+1234567890","password":"testpass"}'

# Test appointments
curl https://api.towncar.com/api/v1/appointments \
  -H "Authorization: Bearer $TOKEN"

# Test services
curl https://api.towncar.com/api/v1/services
```

#### 8.3 Test Integrations

```bash
# Test Stripe
# Make a test payment through mobile app

# Test Firebase notifications
# Send a test push notification

# Test Twilio SMS
# Trigger an SMS notification

# Test SendGrid email
# Trigger a welcome email
```

#### 8.4 Load Testing

```bash
# Install Apache Bench
sudo apt-get install apache2-utils

# Run load test
ab -n 1000 -c 10 https://api.towncar.com/api/v1/services

# Analyze results
# - Requests per second
# - Average response time
# - Error rate
```

#### 8.5 Security Scan

```bash
# Run SSL test
https://www.ssllabs.com/ssltest/analyze.html?d=api.towncar.com

# Run security headers test
https://securityheaders.com/?q=api.towncar.com

# Run OWASP ZAP scan
docker run -t owasp/zap2docker-stable zap-baseline.py \
  -t https://api.towncar.com
```

---

## AWS Resources

### Complete Resource List

| Resource Type | Name | Purpose | Monthly Cost (Est.) |
|--------------|------|---------|-------------------|
| VPC | towncar-prod-vpc | Network isolation | $0 |
| EC2 (t3.medium x2) | towncar-prod-api | API servers | $60 |
| RDS (db.t3.medium) | towncar-prod-db | PostgreSQL primary | $65 |
| RDS (db.t3.medium) | towncar-prod-db-replica | PostgreSQL replica | $65 |
| ElastiCache (cache.t3.medium x2) | towncar-prod-redis | Redis cluster | $85 |
| S3 | towncar-storage-prod | File storage | $20 |
| S3 | towncar-backups-prod | Backup storage | $10 |
| CloudFront | towncar-prod-cdn | CDN | $50 |
| Load Balancer | towncar-prod-lb | Load balancing | $20 |
| NAT Gateway (x2) | towncar-prod-nat | Internet access | $65 |
| Route 53 | towncar.com | DNS | $1 |
| CloudWatch | - | Monitoring | $10 |
| ACM | - | SSL certificates | $0 |
| **Total** | | | **~$451/month** |

*Note: Costs are estimates and may vary based on usage*

---

## Cost Estimation

### Monthly Cost Breakdown

#### Compute
- EC2 instances (t3.medium x2): $60
- Load Balancer: $20
- NAT Gateways (x2): $65

#### Database & Cache
- RDS PostgreSQL (primary): $65
- RDS PostgreSQL (replica): $65
- ElastiCache Redis (x2): $85

#### Storage & CDN
- S3 storage: $30
- CloudFront: $50
- Data transfer: $20

#### Monitoring & Other
- CloudWatch: $10
- Route 53: $1
- AWS support (Developer): $29

**Total Estimated Monthly Cost: $500/month**

### Cost Optimization Tips

1. **Use Reserved Instances** - Save up to 40%
2. **Right-size instances** - Monitor and adjust
3. **Use S3 Lifecycle policies** - Move old data to Glacier
4. **Enable CloudWatch cost anomaly detection**
5. **Set up billing alerts**

---

## Troubleshooting

### Common Issues

#### Issue 1: Database Connection Refused

**Symptoms:**
```
Error: connect ECONNREFUSED
```

**Solutions:**
1. Check security group rules
2. Verify database is running
3. Check DATABASE_URL format
4. Verify network connectivity

```bash
# Test connection
psql "$DATABASE_URL" -c "SELECT 1;"

# Check security group
aws ec2 describe-security-groups \
  --group-ids sg-xxxxx \
  --query 'SecurityGroups[0].IpPermissions'
```

#### Issue 2: API Returns 502 Bad Gateway

**Symptoms:**
- CloudFront/Load Balancer returns 502
- API not accessible

**Solutions:**
1. Check application is running
2. Verify health check endpoint
3. Check application logs
4. Verify security groups

```bash
# Check PM2 status
pm2 status

# Check Docker container
docker ps

# Check logs
pm2 logs towncar-api --lines 100
```

#### Issue 3: SSL Certificate Issues

**Symptoms:**
- "Certificate not trusted" errors
- SSL/TLS handshake failures

**Solutions:**
1. Verify certificate is validated
2. Check certificate domain names
3. Ensure certificate is attached to load balancer

```bash
# Check certificate status
aws acm describe-certificate \
  --certificate-arn $CERT_ARN

# Test SSL
openssl s_client -connect api.towncar.com:443
```

#### Issue 4: High API Latency

**Symptoms:**
- Slow response times
- Timeouts

**Solutions:**
1. Check database query performance
2. Verify Redis cache hit rate
3. Check EC2 instance metrics
4. Review application logs

```bash
# Check slow queries
psql "$DATABASE_URL" -c "SELECT * FROM pg_stat_statements ORDER BY total_time DESC LIMIT 10;"

# Check Redis
redis-cli -h $REDIS_HOST info stats
```

---

## Next Steps

After completing infrastructure setup:

1. **Configure CI/CD Pipeline**
   - Setup GitHub Actions or Jenkins
   - Automate testing and deployment

2. **Setup Backup Verification**
   - Test database restore
   - Document recovery procedures

3. **Create Runbooks**
   - Document common operations
   - Create incident response procedures

4. **Team Training**
   - Train team on production environment
   - Document access procedures

5. **Go-Live Checklist**
   - Complete final security review
   - Perform load testing
   - Schedule launch

---

## Support & Resources

### Documentation
- AWS Documentation: https://docs.aws.amazon.com
- Terraform Documentation: https://www.terraform.io/docs
- Node.js Best Practices: https://github.com/goldbergyoni/nodebestpractices

### Support Contacts
- **Infrastructure Issues**: devops@towncar.com
- **Application Issues**: dev@towncar.com
- **AWS Support**: AWS Support Console

### Emergency Contacts
- **On-Call Engineer**: +1-XXX-XXX-XXXX
- **DevOps Lead**: +1-XXX-XXX-XXXX
- **CTO**: +1-XXX-XXX-XXXX

---

**Document Version:** 1.0.0
**Last Review:** 2025-10-30
**Next Review:** 2025-11-30
