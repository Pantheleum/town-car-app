# AWS Services Overview - Town Car Application

## Table of Contents
1. [Services Summary](#services-summary)
2. [Cost Estimates](#cost-estimates)
3. [Monitoring and Alerting](#monitoring-and-alerting)
4. [Backup and Disaster Recovery](#backup-and-disaster-recovery)
5. [Security and Compliance](#security-and-compliance)
6. [Optimization Recommendations](#optimization-recommendations)

---

## Services Summary

### Core Services

#### 1. Amazon VPC (Virtual Private Cloud)
**Purpose:** Network isolation and security

**Configuration:**
- **Dev:** 10.0.0.0/16 CIDR, 2 AZs
- **Staging:** 10.1.0.0/16 CIDR, 3 AZs
- **Prod:** 10.2.0.0/16 CIDR, 3 AZs

**Components:**
- Public subnets (for ALB, NAT Gateway)
- Private subnets (for application servers)
- Database subnets (isolated for RDS and Redis)
- Internet Gateway
- NAT Gateways (one per AZ)
- Route Tables
- Network ACLs
- VPC Flow Logs (CloudWatch integration)

**Cost:** ~$32-$96/month per environment (NAT Gateway charges)

---

#### 2. Amazon RDS (PostgreSQL)
**Purpose:** Managed relational database for application data

**Specifications:**

| Environment | Instance Type | Storage | Multi-AZ | Backup Retention | IOPS |
|-------------|---------------|---------|----------|------------------|------|
| Dev         | db.t3.micro   | 20 GB   | No       | 1 day            | 3000 |
| Staging     | db.t3.small   | 50 GB   | No       | 3 days           | 3000 |
| Prod        | db.t3.medium  | 100 GB  | Yes      | 7 days           | 3000 |

**Features:**
- PostgreSQL 15.4
- Automated backups
- Point-in-time recovery
- Encryption at rest (AES-256)
- SSL/TLS connections enforced
- Enhanced monitoring (Staging/Prod)
- Performance Insights (Prod)
- CloudWatch logs integration
- Automated minor version upgrades

**Cost Estimate:**
- Dev: ~$15/month
- Staging: ~$40/month
- Prod: ~$120/month (Multi-AZ)

---

#### 3. Amazon ElastiCache (Redis)
**Purpose:** In-memory caching and session management

**Specifications:**

| Environment | Node Type       | Nodes | Multi-AZ | Failover | Snapshot Retention |
|-------------|----------------|-------|----------|----------|--------------------|
| Dev         | cache.t3.micro | 1     | No       | No       | 1 day              |
| Staging     | cache.t3.small | 2     | Yes      | Yes      | 3 days             |
| Prod        | cache.t3.medium| 3     | Yes      | Yes      | 7 days             |

**Features:**
- Redis 7.0
- Encryption at rest
- Automatic failover (Staging/Prod)
- CloudWatch metrics
- Automated backups
- Parameter group optimization

**Cost Estimate:**
- Dev: ~$12/month
- Staging: ~$50/month
- Prod: ~$150/month

---

#### 4. Amazon S3 (Simple Storage Service)
**Purpose:** Object storage for user uploads, static assets, backups

**Buckets:**
1. **Main Storage:** `town-car-storage-{env}`
2. **Access Logs:** `town-car-storage-{env}-logs`
3. **CloudFront Logs:** `town-car-cloudfront-logs-{env}`
4. **Terraform State:** `town-car-terraform-state`

**Features:**
- Versioning enabled
- Server-side encryption (AES-256)
- Lifecycle policies:
  - Transition to IA after 30/60/90 days
  - Expire temp files after 7 days
  - Expire old versions after 90 days
- CORS configuration
- Access logging
- Block public access
- Object Lock (optional for compliance)

**Cost Estimate per Environment:**
- Dev: ~$5-10/month (5GB storage)
- Staging: ~$15-25/month (20GB storage)
- Prod: ~$50-100/month (100GB storage)

---

#### 5. Amazon CloudFront
**Purpose:** Content Delivery Network (CDN) for fast global access

**Configuration:**
- **Dev:** Disabled (cost savings)
- **Staging:** Enabled (PriceClass_100 - US, Europe)
- **Prod:** Enabled (PriceClass_All - Global)

**Features:**
- Origin Access Control for S3
- HTTPS only (TLS 1.2+)
- Custom domain support with ACM certificates
- Cache behaviors for different content types
- Custom error pages for SPA
- CloudWatch metrics
- Access logging
- WAF integration (Prod)

**Cost Estimate:**
- Staging: ~$10-20/month (low traffic)
- Prod: ~$50-200/month (depends on traffic)

---

#### 6. AWS Secrets Manager
**Purpose:** Secure storage and rotation of credentials

**Secrets Stored:**
- RDS master password
- Database connection strings
- API keys
- Third-party service credentials

**Features:**
- Automatic encryption (KMS)
- Automatic rotation (30 days for prod)
- Audit trail (CloudTrail)
- Fine-grained access control

**Cost:** ~$2/month per secret

---

#### 7. AWS Systems Manager (Parameter Store)
**Purpose:** Configuration management and non-sensitive parameters

**Parameters:**
- Redis endpoints
- Application configuration
- Feature flags
- Environment variables

**Cost:** Free for standard parameters

---

### Supporting Services

#### 8. AWS CloudWatch
**Purpose:** Monitoring, logging, and alerting

**Components:**
- **Logs:** Application logs, VPC Flow Logs, RDS logs
- **Metrics:** Custom and AWS service metrics
- **Alarms:** Resource utilization, error rates
- **Dashboards:** Real-time visibility

**Retention:**
- Dev: 7 days
- Staging: 14 days
- Prod: 30 days

**Cost per Environment:**
- Dev: ~$10/month
- Staging: ~$25/month
- Prod: ~$50/month

---

#### 9. AWS CloudTrail
**Purpose:** API activity logging and audit trail

**Features:**
- All API calls logged
- Multi-region trail
- Log file validation
- S3 storage with encryption
- CloudWatch Logs integration

**Cost:** ~$2/month (after free tier)

---

#### 10. AWS IAM (Identity and Access Management)
**Purpose:** Access control and security

**Components:**
- User groups (Admins, Developers, DevOps)
- Service roles (EC2, Lambda, RDS monitoring)
- Policies (least privilege access)
- MFA enforcement

**Cost:** Free

---

#### 11. Amazon Route 53 (Optional)
**Purpose:** DNS management for custom domains

**Features:**
- Hosted zones
- Health checks
- Routing policies
- DNSSEC support

**Cost:** ~$1/month per hosted zone + $0.50 per million queries

---

#### 12. AWS Certificate Manager (ACM)
**Purpose:** SSL/TLS certificates for HTTPS

**Features:**
- Free SSL certificates
- Automatic renewal
- CloudFront integration
- Multi-domain support

**Cost:** Free

---

#### 13. AWS WAF (Web Application Firewall) - Production Only
**Purpose:** Application layer protection

**Features:**
- DDoS protection
- Bot mitigation
- Rate limiting
- Custom rules
- Managed rule sets

**Cost:** ~$15-50/month (depends on rules and traffic)

---

#### 14. AWS GuardDuty (Recommended)
**Purpose:** Threat detection and continuous monitoring

**Features:**
- VPC Flow Log analysis
- CloudTrail log analysis
- DNS query logs
- Threat intelligence feeds

**Cost:** ~$30-100/month (varies with data volume)

---

#### 15. AWS Config (Recommended for Production)
**Purpose:** Resource compliance and configuration tracking

**Features:**
- Configuration history
- Compliance rules
- Change notifications
- Remediation actions

**Cost:** ~$10-30/month

---

## Cost Estimates

### Monthly Cost Breakdown by Environment

#### Development Environment
```
Service                    Cost/Month
----------------------------------------
VPC (NAT Gateway)          $32
RDS (db.t3.micro)          $15
ElastiCache (t3.micro)     $12
S3 Storage                 $10
CloudWatch                 $10
Secrets Manager            $4
Other Services             $5
----------------------------------------
TOTAL:                     ~$88/month
```

#### Staging Environment
```
Service                    Cost/Month
----------------------------------------
VPC (NAT Gateways x3)      $96
RDS (db.t3.small)          $40
ElastiCache (t3.small x2)  $50
S3 Storage                 $20
CloudFront                 $15
CloudWatch                 $25
Secrets Manager            $4
Other Services             $10
----------------------------------------
TOTAL:                     ~$260/month
```

#### Production Environment
```
Service                    Cost/Month
----------------------------------------
VPC (NAT Gateways x3)      $96
RDS (db.t3.medium, Multi-AZ) $120
ElastiCache (t3.medium x3) $150
S3 Storage                 $75
CloudFront                 $100
CloudWatch                 $50
WAF                        $30
GuardDuty                  $50
Secrets Manager            $6
Route 53                   $5
Other Services             $20
----------------------------------------
TOTAL:                     ~$702/month
```

### Annual Cost Summary
```
Environment    Monthly    Annual    Notes
---------------------------------------------------------------
Development    $88        $1,056    Can be shut down after hours
Staging        $260       $3,120    Can be shut down weekends
Production     $702       $8,424    24/7 operation
---------------------------------------------------------------
TOTAL:         $1,050     $12,600   All environments
```

### Cost Optimization Opportunities

1. **Reserved Instances (1-year term):**
   - RDS: 30-40% savings (~$60/month)
   - ElastiCache: 30-40% savings (~$60/month)
   - Total potential savings: ~$1,440/year

2. **Savings Plans:**
   - Compute Savings Plan for EC2/ECS: 15-20% savings

3. **Auto-shutdown for Non-Production:**
   - Dev environment: shut down after 7pm and weekends
   - Potential savings: ~$400/year

4. **S3 Intelligent-Tiering:**
   - Automatic cost optimization
   - Potential savings: 20-40% on storage costs

5. **CloudFront Cost Optimization:**
   - Use Origin Shield for popular content
   - Optimize cache behaviors

**Total Potential Annual Savings: ~$2,500-3,000**

---

## Monitoring and Alerting

### CloudWatch Metrics and Alarms

#### RDS Database Alarms

| Metric | Threshold | Action |
|--------|-----------|--------|
| CPU Utilization | > 80% for 10 min | Email alert |
| Free Storage Space | < 5 GB | Email alert |
| Freeable Memory | < 256 MB | Email alert |
| Database Connections | > 80% of max | Email alert |
| Read/Write Latency | > 100ms | Email alert |

#### ElastiCache Redis Alarms

| Metric | Threshold | Action |
|--------|-----------|--------|
| CPU Utilization | > 75% | Email alert |
| Memory Usage | > 80% | Email alert |
| Evictions | > 1000/5min | Email alert |
| Connection Count | > threshold | Email alert |
| Cache Hit Rate | < 80% | Email alert |

#### S3 Bucket Alarms

| Metric | Threshold | Action |
|--------|-----------|--------|
| Bucket Size | > 100GB (prod), 50GB (others) | Email alert |
| 4xx Errors | > 5% | Email alert |
| 5xx Errors | > 1% | Email alert |

#### CloudFront Alarms

| Metric | Threshold | Action |
|--------|-----------|--------|
| 4xx Error Rate | > 5% | Email alert |
| 5xx Error Rate | > 1% | Email alert |
| Origin Latency | > 1000ms | Email alert |
| Cache Hit Rate | < 70% | Email alert |

### Notification Channels

**SNS Topics:**
- `towncar-{env}-critical-alerts` - PagerDuty/Phone
- `towncar-{env}-warning-alerts` - Email
- `towncar-{env}-info-alerts` - Slack

**Alert Routing:**
```
Critical (Production):
  - Database down
  - High error rates (>5%)
  - Security incidents
  → PagerDuty + SMS + Email

Warning:
  - High resource utilization
  - Backup failures
  - Performance degradation
  → Email + Slack

Info:
  - Successful deployments
  - Scheduled maintenance
  - Cost alerts
  → Slack
```

### Dashboards

**Production Dashboard Components:**
1. Application Health Overview
2. Database Performance
3. Cache Performance
4. Storage Metrics
5. CDN Performance
6. Error Rates
7. Cost Tracking

---

## Backup and Disaster Recovery

### Backup Strategy

#### RDS Automated Backups

| Environment | Retention | Backup Window | Point-in-Time Recovery |
|-------------|-----------|---------------|------------------------|
| Dev         | 1 day     | 03:00-04:00 UTC | Yes |
| Staging     | 3 days    | 03:00-04:00 UTC | Yes |
| Prod        | 7 days    | 03:00-04:00 UTC | Yes |

**Manual Snapshots:**
- Before major deployments
- Before database schema changes
- Monthly production snapshots (retained 30 days)

#### ElastiCache Snapshots

| Environment | Retention | Snapshot Window |
|-------------|-----------|----------------|
| Dev         | 1 day     | 03:00-05:00 UTC |
| Staging     | 3 days    | 03:00-05:00 UTC |
| Prod        | 7 days    | 03:00-05:00 UTC |

#### S3 Versioning and Lifecycle

- **Versioning:** Enabled on all buckets
- **Old Version Retention:** 90 days
- **Deleted Object Retention:** 30 days (via versioning)
- **Cross-Region Replication:** Optional for production critical data

### Disaster Recovery Plan

#### Recovery Time Objective (RTO) and Recovery Point Objective (RPO)

| Environment | RTO | RPO | Strategy |
|-------------|-----|-----|----------|
| Dev | 24 hours | 24 hours | Backup/Restore |
| Staging | 4 hours | 1 hour | Backup/Restore |
| Prod | 1 hour | 5 minutes | Multi-AZ + Backup |

#### DR Procedures

**Scenario 1: Database Failure**
1. Multi-AZ automatically fails over to standby (prod)
2. Promote read replica (if configured)
3. Restore from automated backup
4. Restore from manual snapshot
5. **Time:** 5 min (failover) to 30 min (restore)

**Scenario 2: Region Failure**
1. DNS failover to secondary region (if configured)
2. Deploy infrastructure in alternate region using Terraform
3. Restore RDS from snapshot in new region
4. Update application configuration
5. **Time:** 2-4 hours

**Scenario 3: Data Corruption**
1. Identify corruption time
2. Create new RDS instance from point-in-time backup
3. Validate data integrity
4. Update application to use new database
5. **Time:** 30-60 minutes

**Scenario 4: S3 Data Loss**
1. Restore from S3 versioning
2. Restore from backup bucket (if cross-region replication enabled)
3. **Time:** Minutes to hours (depending on data volume)

### Backup Testing

**Schedule:**
- Monthly: Restore test for development
- Quarterly: Full DR drill for staging
- Annually: Complete DR exercise for production

**Test Checklist:**
- RDS snapshot restore
- Redis snapshot restore
- S3 data recovery
- Infrastructure rebuild from Terraform
- Application deployment
- Data validation
- Performance verification

---

## Security and Compliance

### Security Layers

#### 1. Network Security
- **VPC Isolation:** Separate VPCs per environment
- **Private Subnets:** Databases never exposed to internet
- **Security Groups:** Least privilege access
- **Network ACLs:** Additional subnet-level protection
- **VPC Flow Logs:** Network traffic monitoring
- **NAT Gateways:** Controlled outbound access

#### 2. Data Security
- **Encryption at Rest:**
  - RDS: AES-256 encryption
  - ElastiCache: At-rest encryption
  - S3: Server-side encryption (AES-256)
  - EBS volumes: Encrypted
- **Encryption in Transit:**
  - SSL/TLS for all connections
  - HTTPS only for web traffic
  - RDS SSL connections enforced

#### 3. Access Control
- **IAM:**
  - Least privilege policies
  - Role-based access
  - MFA required for privileged operations
  - Regular access reviews
- **Secrets Management:**
  - AWS Secrets Manager for credentials
  - Automatic rotation
  - No hardcoded secrets

#### 4. Monitoring and Detection
- **CloudTrail:** All API calls logged
- **GuardDuty:** Threat detection
- **Config:** Compliance monitoring
- **CloudWatch:** Real-time monitoring
- **VPC Flow Logs:** Network analysis

#### 5. Application Security
- **WAF:** Web application firewall (prod)
- **Rate Limiting:** API throttling
- **DDoS Protection:** AWS Shield Standard (free)
- **Security Headers:** CORS, CSP, HSTS

### Compliance Requirements

#### SOC 2 / ISO 27001 (If Required)
- Automated backup verification
- Access logging and monitoring
- Incident response procedures
- Regular security audits
- Data classification
- Employee access controls

#### GDPR (If Applicable)
- Data encryption
- Right to deletion (implemented in app)
- Data export capabilities
- Privacy by design
- Data retention policies

#### PCI DSS (If Handling Payments)
- Network segmentation
- Encryption requirements
- Access control
- Regular security testing
- Incident response plan

### Security Best Practices Checklist

- [ ] MFA enabled on all IAM users
- [ ] Root account locked down
- [ ] CloudTrail enabled and monitored
- [ ] GuardDuty enabled
- [ ] Config rules for compliance
- [ ] Encryption enabled on all services
- [ ] Security groups follow least privilege
- [ ] No public database access
- [ ] Secrets stored in Secrets Manager
- [ ] Regular security audits scheduled
- [ ] Backup testing performed regularly
- [ ] Incident response plan documented
- [ ] Security training for team members
- [ ] Vulnerability scanning in place
- [ ] Patch management process defined

---

## Optimization Recommendations

### Performance Optimization

1. **Database:**
   - Enable Performance Insights
   - Monitor slow query log
   - Optimize indexes
   - Consider read replicas for read-heavy workloads
   - Use connection pooling (PgBouncer)

2. **Caching:**
   - Implement Redis caching strategy
   - Cache frequently accessed data
   - Use Redis for session management
   - Monitor cache hit rates

3. **CDN:**
   - Maximize CloudFront cache hit ratio
   - Optimize cache behaviors
   - Use CloudFront Functions for edge logic
   - Enable compression

4. **Storage:**
   - Use S3 Transfer Acceleration for uploads
   - Implement multipart uploads for large files
   - Optimize image sizes
   - Use appropriate storage classes

### Cost Optimization

1. **Right-sizing:**
   - Monitor resource utilization
   - Downsize underutilized instances
   - Use AWS Compute Optimizer recommendations

2. **Reserved Capacity:**
   - Purchase RDS Reserved Instances (1-year)
   - Purchase ElastiCache Reserved Nodes
   - Estimated savings: 30-40%

3. **Auto-scaling:**
   - Implement auto-scaling for compute resources
   - Scale down non-prod environments after hours
   - Use spot instances for non-critical workloads

4. **Storage Optimization:**
   - S3 Intelligent-Tiering
   - Lifecycle policies
   - Delete old logs and unused data
   - Compress backups

5. **Monitoring:**
   - Set up cost alerts
   - Use AWS Cost Explorer
   - Tag all resources for cost allocation
   - Regular cost reviews

### Scalability Planning

**Current Capacity:**
- Dev: 100-500 users
- Staging: 500-2000 users
- Prod: 2000-10000 users

**Growth Projection:**
| Users | RDS Instance | Redis Nodes | Estimated Cost |
|-------|-------------|-------------|----------------|
| 10K   | db.t3.medium | 3 x t3.medium | $702/month |
| 50K   | db.m5.large  | 3 x m5.large  | $1,500/month |
| 100K  | db.m5.xlarge | 6 x m5.large  | $3,000/month |
| 500K  | db.r5.2xlarge| 9 x r5.large  | $8,000/month |

**Scaling Triggers:**
- Database CPU > 60% sustained
- Connection count > 70% of maximum
- Cache memory > 75%
- Response time > 500ms

---

## Support and Maintenance

### AWS Support Plan

**Recommended:**
- Dev/Staging: AWS Basic Support (Free)
- Production: AWS Business Support ($100/month minimum)

**Business Support Benefits:**
- 24/7 phone, email, and chat access
- 1-hour response time for production down
- Infrastructure Event Management
- Trusted Advisor checks
- API access to support cases

### Maintenance Windows

**Scheduled Maintenance:**
- Development: Weekdays 9 PM - 5 AM EST
- Staging: Weekdays 9 PM - 5 AM EST
- Production: Sundays 2 AM - 6 AM EST

**Patching Schedule:**
- Security patches: Within 48 hours
- Minor updates: Monthly maintenance window
- Major updates: Quarterly, with testing

---

## Getting Started

### Prerequisites
1. AWS Account with billing enabled
2. IAM user with AdministratorAccess
3. AWS CLI configured
4. Terraform installed (v1.5+)
5. Git repository access

### Initial Setup Steps

1. **Prepare AWS Account:**
   ```bash
   # Follow aws-setup-guide.md
   # Enable MFA, create IAM users, configure billing alerts
   ```

2. **Create Terraform Backend:**
   ```bash
   # Create S3 bucket and DynamoDB table for state
   ./scripts/aws/setup-terraform-backend.sh
   ```

3. **Deploy Infrastructure:**
   ```bash
   cd infrastructure/terraform/environments/dev
   terraform init
   terraform plan
   terraform apply
   ```

4. **Verify Deployment:**
   ```bash
   # Check resources
   aws rds describe-db-instances
   aws elasticache describe-replication-groups
   aws s3 ls
   ```

5. **Configure Application:**
   ```bash
   # Update environment variables with endpoints
   # Deploy application code
   ```

### Next Steps
1. Set up CI/CD pipeline
2. Configure monitoring dashboards
3. Implement backup testing
4. Document runbooks
5. Train team on AWS operations

---

## Contact and Support

**Internal Contacts:**
- DevOps Team: devops@towncar.com
- Security Team: security@towncar.com
- Infrastructure Lead: infra-lead@towncar.com

**AWS Support:**
- Support Center: https://console.aws.amazon.com/support/
- TAM (if Enterprise support): tam@amazon.com

**Emergency Contacts:**
- On-Call: +1-XXX-XXX-XXXX
- PagerDuty: https://towncar.pagerduty.com

---

*Last Updated: October 30, 2025*
*Version: 1.0*
*Owner: DevOps Team*
