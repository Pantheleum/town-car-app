# Town Car - Disaster Recovery Plan

## Document Information
- **Document Version**: 1.0
- **Last Updated**: 2025-10-30
- **Review Frequency**: Quarterly
- **Next Review Date**: 2026-01-30

---

## Executive Summary

This Disaster Recovery (DR) Plan outlines the procedures for recovering the Town Car system in the event of a disaster, system failure, or data loss. The plan defines Recovery Time Objectives (RTO) and Recovery Point Objectives (RPO) for all critical systems.

---

## Recovery Objectives

### RTO (Recovery Time Objective)
Maximum tolerable length of time the system can be down:
- **Critical Services** (API, Authentication): 1 hour
- **Database**: 2 hours
- **Mobile Apps**: 4 hours (via app stores)
- **Admin Panel**: 4 hours
- **Analytics/Reporting**: 24 hours

### RPO (Recovery Point Objective)
Maximum tolerable amount of data loss:
- **Database**: 15 minutes (continuous replication)
- **File Storage (S3)**: 0 (versioning enabled)
- **Logs**: 1 hour
- **Backups**: 24 hours

---

## Disaster Scenarios

### 1. Database Failure

#### Scenario
PostgreSQL RDS instance becomes unavailable or corrupted.

#### Detection
- CloudWatch alarm: Database connection failures
- Health check endpoint fails
- Application errors in Sentry

#### Recovery Procedure

**Step 1: Assess the Damage**
```bash
# Check RDS instance status
aws rds describe-db-instances --db-instance-identifier towncar-prod-db

# Review CloudWatch metrics
aws cloudwatch get-metric-statistics \
  --namespace AWS/RDS \
  --metric-name DatabaseConnections \
  --dimensions Name=DBInstanceIdentifier,Value=towncar-prod-db
```

**Step 2: Restore from Automated Backup**
```bash
# List available snapshots
aws rds describe-db-snapshots \
  --db-instance-identifier towncar-prod-db \
  --snapshot-type automated

# Restore from latest snapshot
aws rds restore-db-instance-from-db-snapshot \
  --db-instance-identifier towncar-prod-db-restored \
  --db-snapshot-identifier rds:towncar-prod-db-2025-10-30-00-00 \
  --db-instance-class db.t3.medium \
  --availability-zone us-east-1a

# Wait for restore to complete (10-30 minutes)
aws rds wait db-instance-available \
  --db-instance-identifier towncar-prod-db-restored
```

**Step 3: Update Application Configuration**
```bash
# Update DATABASE_URL in .env.production
# Point to restored instance

# Restart application
pm2 reload ecosystem.config.js
```

**Step 4: Verify Recovery**
```bash
# Test database connection
psql $DATABASE_URL -c "SELECT COUNT(*) FROM users;"

# Run health checks
curl https://api.towncar.com/health

# Verify application functionality
```

**Estimated Recovery Time**: 1-2 hours

---

### 2. Complete AWS Region Failure

#### Scenario
Entire AWS us-east-1 region becomes unavailable.

#### Detection
- All services unreachable
- AWS Health Dashboard shows regional issues
- Multiple CloudWatch alarms firing

#### Recovery Procedure

**Step 1: Activate DR Region**
```bash
# Switch to DR region (us-west-2)
export AWS_DEFAULT_REGION=us-west-2

# Verify DR infrastructure is ready
terraform state pull
```

**Step 2: Promote Read Replica**
```bash
# Promote read replica to standalone database
aws rds promote-read-replica \
  --db-instance-identifier towncar-prod-db-replica-west

# Wait for promotion (5-10 minutes)
aws rds wait db-instance-available \
  --db-instance-identifier towncar-prod-db-replica-west
```

**Step 3: Update DNS**
```bash
# Update DNS records to point to DR region
# Use Route 53 or your DNS provider

# Example for Route 53
aws route53 change-resource-record-sets \
  --hosted-zone-id Z1234567890ABC \
  --change-batch file://dns-failover.json
```

**Step 4: Deploy Application to DR Region**
```bash
# Deploy backend to DR servers
./scripts/deploy-backend-production.sh \
  --region us-west-2 \
  --environment dr

# Restart services
ssh dr-server-1.towncar.com "pm2 reload all"
```

**Step 5: Verify DR Environment**
```bash
# Test all endpoints
curl https://api.towncar.com/health

# Monitor error rates in Sentry
# Check CloudWatch dashboards
```

**Estimated Recovery Time**: 2-4 hours

---

### 3. Data Corruption or Accidental Deletion

#### Scenario
Critical data is corrupted or accidentally deleted (e.g., SQL injection, admin error).

#### Detection
- Data integrity checks fail
- User reports of missing data
- Unexpected database size changes

#### Recovery Procedure

**Step 1: Stop Write Operations**
```bash
# Put application in maintenance mode
export MAINTENANCE_MODE=true
pm2 reload all

# Or stop application entirely
pm2 stop all
```

**Step 2: Identify Recovery Point**
```bash
# List available backups
aws rds describe-db-snapshots \
  --db-instance-identifier towncar-prod-db

# List S3 backups
aws s3 ls s3://towncar-backups-prod/backups/database/
```

**Step 3: Restore to Point-in-Time**
```bash
# Restore database to specific time
aws rds restore-db-instance-to-point-in-time \
  --source-db-instance-identifier towncar-prod-db \
  --target-db-instance-identifier towncar-prod-db-pitr \
  --restore-time 2025-10-30T14:00:00Z

# Wait for restore
aws rds wait db-instance-available \
  --db-instance-identifier towncar-prod-db-pitr
```

**Step 4: Validate Restored Data**
```bash
# Connect to restored database
psql $RESTORED_DATABASE_URL

# Verify data integrity
SELECT COUNT(*) FROM users;
SELECT COUNT(*) FROM bookings;
SELECT COUNT(*) FROM payments;

# Check for missing or corrupted records
```

**Step 5: Merge Changes if Needed**
```bash
# If data was created after corruption, merge changes
pg_dump $CURRENT_DATABASE_URL > current_delta.sql

# Review and apply delta to restored database
psql $RESTORED_DATABASE_URL < current_delta_filtered.sql
```

**Step 6: Switch to Restored Database**
```bash
# Update DATABASE_URL
# Restart application
pm2 reload all

# Disable maintenance mode
export MAINTENANCE_MODE=false
```

**Estimated Recovery Time**: 1-3 hours

---

### 4. S3 Bucket Corruption or Loss

#### Scenario
S3 bucket data becomes corrupted or deleted.

#### Detection
- 404 errors for uploaded files
- User reports of missing images/documents
- S3 metrics show unexpected delete operations

#### Recovery Procedure

**Step 1: Stop Delete Operations**
```bash
# Enable MFA delete on bucket (if not already enabled)
aws s3api put-bucket-versioning \
  --bucket towncar-uploads-prod \
  --versioning-configuration Status=Enabled,MFADelete=Enabled
```

**Step 2: Restore from Versioning**
```bash
# List deleted objects
aws s3api list-object-versions \
  --bucket towncar-uploads-prod \
  --prefix "" \
  --output json > deleted_objects.json

# Restore specific objects
aws s3api copy-object \
  --copy-source towncar-uploads-prod/path/to/file.jpg?versionId=VERSION_ID \
  --bucket towncar-uploads-prod \
  --key path/to/file.jpg
```

**Step 3: Restore from Backup Bucket**
```bash
# Sync from backup/replica bucket
aws s3 sync s3://towncar-uploads-prod-replica/ s3://towncar-uploads-prod/ \
  --exclude "*" \
  --include "uploads/*"
```

**Step 4: Verify Recovery**
```bash
# Test file access
curl https://cdn.towncar.com/uploads/test-file.jpg

# Check CloudFront cache
aws cloudfront create-invalidation \
  --distribution-id DISTRIBUTION_ID \
  --paths "/*"
```

**Estimated Recovery Time**: 30 minutes to 2 hours

---

### 5. Application Server Failure

#### Scenario
EC2 instances running the backend API become unavailable.

#### Detection
- Load balancer health checks fail
- CloudWatch alarm: Unhealthy host count
- API requests timeout

#### Recovery Procedure

**Step 1: Check Load Balancer**
```bash
# Check target health
aws elbv2 describe-target-health \
  --target-group-arn TARGET_GROUP_ARN
```

**Step 2: Launch New Instances**
```bash
# Launch replacement instances from AMI
aws ec2 run-instances \
  --image-id ami-XXXXXXXXX \
  --instance-type t3.medium \
  --key-name towncar-prod \
  --security-group-ids sg-XXXXXXXXX \
  --subnet-id subnet-XXXXXXXXX \
  --iam-instance-profile Name=towncar-api-role \
  --tag-specifications 'ResourceType=instance,Tags=[{Key=Name,Value=towncar-api-recovery}]'
```

**Step 3: Deploy Application**
```bash
# SSH to new instance
ssh ec2-user@NEW_INSTANCE_IP

# Deploy application
cd /var/www/towncar-api
./scripts/deploy-backend-production.sh
```

**Step 4: Register with Load Balancer**
```bash
# Register new instance
aws elbv2 register-targets \
  --target-group-arn TARGET_GROUP_ARN \
  --targets Id=INSTANCE_ID
```

**Step 5: Verify Recovery**
```bash
# Check target health
aws elbv2 describe-target-health \
  --target-group-arn TARGET_GROUP_ARN

# Test API
curl https://api.towncar.com/health
```

**Estimated Recovery Time**: 30 minutes to 1 hour

---

## Backup Strategy

### Automated Backups

#### Database Backups
- **Frequency**: Continuous (AWS RDS automated backups)
- **Retention**: 30 days
- **Type**: Full + transaction log backups
- **Storage**: RDS snapshots + S3 exports
- **Verification**: Weekly restore tests

#### File Storage Backups
- **Frequency**: Real-time (S3 versioning)
- **Retention**: 90 days
- **Type**: Incremental
- **Storage**: S3 with cross-region replication
- **Verification**: Monthly integrity checks

#### Application Backups
- **Frequency**: Daily (2:00 AM UTC)
- **Retention**: 30 days
- **Type**: Full application code + configuration
- **Storage**: S3
- **Verification**: Quarterly deployment tests

### Backup Monitoring

```bash
# Check RDS backup status
aws rds describe-db-instances \
  --db-instance-identifier towncar-prod-db \
  --query 'DBInstances[0].LatestRestorableTime'

# Check S3 replication status
aws s3api get-bucket-replication \
  --bucket towncar-uploads-prod

# Verify backup integrity
./scripts/verify-backups.sh
```

---

## Emergency Contacts

### On-Call Rotation
- **Primary**: [Name] - [Phone] - [Email]
- **Secondary**: [Name] - [Phone] - [Email]
- **Escalation**: [Name] - [Phone] - [Email]

### Service Providers
- **AWS Support**: 1-800-XXX-XXXX (Premium Support)
- **Database Admin**: [Contact]
- **Security Team**: [Contact]
- **Management**: [Contact]

### Communication Channels
- **Incident Slack Channel**: #towncar-incidents
- **Status Page**: status.towncar.com
- **Escalation Email**: incidents@towncar.com

---

## Post-Disaster Procedures

### 1. Incident Report
Document the following within 24 hours:
- Incident timeline
- Root cause analysis
- Recovery steps taken
- Data loss (if any)
- Service downtime duration
- Lessons learned

### 2. System Verification
Complete verification checklist:
- [ ] All services operational
- [ ] Data integrity verified
- [ ] No ongoing issues
- [ ] Monitoring restored
- [ ] Backups resumed
- [ ] Performance metrics normal

### 3. Communication
- Notify all stakeholders
- Update status page
- Send customer communications (if needed)
- Document in incident log

### 4. Review and Improve
- Update DR plan based on lessons learned
- Conduct post-mortem meeting
- Implement preventive measures
- Schedule follow-up tests

---

## Testing and Validation

### DR Test Schedule
- **Backup Restore Test**: Monthly
- **Failover Test**: Quarterly
- **Full DR Drill**: Semi-annually
- **Plan Review**: Quarterly

### Test Procedures

#### Monthly Backup Restore Test
```bash
# Restore latest backup to test environment
./scripts/test-backup-restore.sh

# Verify data integrity
./scripts/verify-data-integrity.sh

# Document results
```

#### Quarterly Failover Test
```bash
# Simulate primary region failure
# Activate DR region
# Verify all services
# Switch back to primary
# Document results
```

---

## Document Maintenance

### Review Process
1. Quarterly review by IT team
2. Update contact information
3. Test recovery procedures
4. Update RTOs/RPOs as needed
5. Version control changes

### Change Log
| Date | Version | Changes | Author |
|------|---------|---------|--------|
| 2025-10-30 | 1.0 | Initial document | Agent 19 |

---

## Appendix

### A. Quick Reference Commands

**Database Restore**:
```bash
aws rds restore-db-instance-from-db-snapshot \
  --db-instance-identifier towncar-prod-db-restored \
  --db-snapshot-identifier <SNAPSHOT_ID>
```

**S3 Sync**:
```bash
aws s3 sync s3://SOURCE/ s3://DESTINATION/ --exclude "*" --include "critical/*"
```

**Application Restart**:
```bash
ssh api.towncar.com "pm2 reload all"
```

### B. Recovery Checklist Template

```
[ ] Disaster identified and assessed
[ ] Stakeholders notified
[ ] Recovery team assembled
[ ] Recovery procedure selected
[ ] Backups verified
[ ] Recovery initiated
[ ] System functionality tested
[ ] Data integrity verified
[ ] Services restored
[ ] Monitoring active
[ ] Incident documented
[ ] Post-mortem scheduled
```

---

**Document Owner**: IT Operations Manager
**Approval**: CTO
**Next Review**: 2026-01-30
