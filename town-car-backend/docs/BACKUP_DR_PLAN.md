# Backup & Disaster Recovery Plan

**Project:** Town Car Application
**Version:** 1.0.0
**Last Updated:** 2025-10-30
**Status:** Production Ready

---

## Table of Contents

1. [Overview](#overview)
2. [Backup Strategy](#backup-strategy)
3. [Automated Backups](#automated-backups)
4. [Manual Backup Procedures](#manual-backup-procedures)
5. [Restore Procedures](#restore-procedures)
6. [Disaster Recovery Scenarios](#disaster-recovery-scenarios)
7. [Testing & Validation](#testing--validation)
8. [Contact Information](#contact-information)

---

## Overview

### Objectives

This Backup and Disaster Recovery (DR) plan ensures business continuity for the Town Car application by:

- **Minimizing data loss** through regular automated backups
- **Ensuring rapid recovery** from failures or disasters
- **Maintaining service availability** during incidents
- **Protecting against data corruption** and security breaches

### Recovery Objectives

| Metric | Target | Description |
|--------|--------|-------------|
| **RPO** (Recovery Point Objective) | 5 minutes | Maximum acceptable data loss |
| **RTO** (Recovery Time Objective) | 1 hour | Maximum acceptable downtime |
| **Backup Frequency** | Continuous + Daily | Frequency of backup operations |
| **Backup Retention** | 30 days | How long backups are kept |

### Scope

This plan covers:
- Database backups (PostgreSQL)
- File storage backups (S3)
- Application configuration
- Infrastructure state (Terraform)
- Secrets and credentials

---

## Backup Strategy

### 1. Database Backups (PostgreSQL)

#### Automated Daily Backups

**Method:** AWS RDS Automated Backups
- **Frequency:** Daily at 2:00 AM UTC
- **Retention:** 7 days (automatic)
- **Storage:** Same region as RDS instance

**Method:** Manual Snapshots to S3
- **Frequency:** Daily at 2:30 AM UTC
- **Retention:** 30 days
- **Storage:** Cross-region S3 bucket
- **Encryption:** AES-256

#### Point-in-Time Recovery

**Method:** RDS Transaction Logs
- **Granularity:** 5-minute intervals
- **Retention:** 7 days
- **Capability:** Restore to any point within retention period

#### Read Replica

**Method:** RDS Read Replica
- **Purpose:** High availability and DR
- **Location:** Different availability zone
- **Lag:** < 1 second
- **Promotion:** Can be promoted to primary in ~5 minutes

### 2. File Storage Backups (S3)

#### Versioning

**Method:** S3 Versioning
- **Status:** Enabled on all production buckets
- **Retention:** 30 days for non-current versions
- **Purpose:** Protect against accidental deletion/overwrite

#### Cross-Region Replication

**Method:** S3 CRR
- **Source:** us-east-1
- **Destination:** us-west-2
- **Replication:** Real-time
- **Purpose:** Disaster recovery and compliance

#### Lifecycle Policies

```json
{
  "Rules": [
    {
      "Id": "Archive-old-versions",
      "Status": "Enabled",
      "NoncurrentVersionTransitions": [
        {
          "NoncurrentDays": 30,
          "StorageClass": "GLACIER"
        }
      ],
      "NoncurrentVersionExpiration": {
        "NoncurrentDays": 90
      }
    }
  ]
}
```

### 3. Application Configuration

#### Environment Variables

**Method:** AWS Systems Manager Parameter Store
- **Backup:** Daily export to encrypted S3
- **Versioning:** Enabled
- **Encryption:** KMS

**Backup Script:**

```bash
#!/bin/bash
# Backup Parameter Store values

BACKUP_BUCKET="towncar-backups-prod"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="parameters_${TIMESTAMP}.json"

# Export parameters
aws ssm get-parameters-by-path \
  --path "/towncar/prod" \
  --recursive \
  --with-decryption > "$BACKUP_FILE"

# Encrypt and upload to S3
aws s3 cp "$BACKUP_FILE" "s3://${BACKUP_BUCKET}/parameters/${BACKUP_FILE}" \
  --sse aws:kms \
  --sse-kms-key-id alias/towncar-backup-key

# Clean up
rm "$BACKUP_FILE"
```

#### Infrastructure State

**Method:** Terraform State in S3
- **Versioning:** Enabled
- **Locking:** DynamoDB table
- **Encryption:** Enabled
- **Backup:** Automatic via S3 versioning

### 4. Application Code

**Method:** Git Repository
- **Platform:** GitHub
- **Branches:** Protected
- **Backups:** GitHub automatic backups
- **Additional:** Daily clone to S3

### 5. Secrets and Credentials

**Method:** AWS Secrets Manager
- **Rotation:** Automated where possible
- **Backup:** Daily export to encrypted S3
- **Access:** Restricted IAM policies

---

## Automated Backups

### Database Backup Script

**File:** `scripts/backup/backup-database.sh`

```bash
#!/bin/bash
###############################################################################
# AUTOMATED DATABASE BACKUP SCRIPT
###############################################################################

set -e

# Configuration
BACKUP_BUCKET="${BACKUP_BUCKET:-towncar-backups-prod}"
BACKUP_RETENTION_DAYS="${BACKUP_RETENTION_DAYS:-30}"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
DATE=$(date +%Y-%m-%d)
BACKUP_NAME="towncar_backup_${TIMESTAMP}"

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
NC='\033[0m'

echo "Starting database backup: $BACKUP_NAME"

# Create backup directory
mkdir -p /tmp/backups

# Perform database backup
echo "Creating database dump..."
pg_dump "$DATABASE_URL" | gzip > "/tmp/backups/${BACKUP_NAME}.sql.gz"

if [ $? -ne 0 ]; then
    echo -e "${RED}Database backup failed!${NC}"
    exit 1
fi

# Get file size
BACKUP_SIZE=$(du -h "/tmp/backups/${BACKUP_NAME}.sql.gz" | cut -f1)
echo "Backup size: $BACKUP_SIZE"

# Upload to S3
echo "Uploading to S3..."
aws s3 cp "/tmp/backups/${BACKUP_NAME}.sql.gz" \
  "s3://${BACKUP_BUCKET}/database/${DATE}/${BACKUP_NAME}.sql.gz" \
  --sse aws:kms \
  --sse-kms-key-id alias/towncar-backup-key \
  --storage-class STANDARD_IA

if [ $? -ne 0 ]; then
    echo -e "${RED}S3 upload failed!${NC}"
    exit 1
fi

echo -e "${GREEN}Backup uploaded successfully${NC}"

# Verify backup in S3
echo "Verifying backup..."
aws s3 ls "s3://${BACKUP_BUCKET}/database/${DATE}/${BACKUP_NAME}.sql.gz"

# Clean up local backup
rm "/tmp/backups/${BACKUP_NAME}.sql.gz"

# Clean old backups (keep last N days)
echo "Cleaning old backups..."
aws s3 ls "s3://${BACKUP_BUCKET}/database/" | \
  while read -r line; do
    backup_date=$(echo "$line" | awk '{print $2}' | sed 's/\///')
    if [ -n "$backup_date" ]; then
      backup_timestamp=$(date -d "$backup_date" +%s)
      retention_timestamp=$(date -d "$BACKUP_RETENTION_DAYS days ago" +%s)

      if [ "$backup_timestamp" -lt "$retention_timestamp" ]; then
        echo "Deleting old backup: $backup_date"
        aws s3 rm "s3://${BACKUP_BUCKET}/database/${backup_date}/" --recursive
      fi
    fi
  done

# Create RDS snapshot
echo "Creating RDS snapshot..."
SNAPSHOT_ID="towncar-prod-${TIMESTAMP}"
aws rds create-db-snapshot \
  --db-instance-identifier towncar-prod-db \
  --db-snapshot-identifier "$SNAPSHOT_ID" \
  --tags "Key=BackupDate,Value=${DATE}" "Key=AutomatedBackup,Value=true"

echo -e "${GREEN}Backup completed successfully!${NC}"
echo "Backup: s3://${BACKUP_BUCKET}/database/${DATE}/${BACKUP_NAME}.sql.gz"
echo "RDS Snapshot: $SNAPSHOT_ID"

# Send notification
if [ -n "${SLACK_WEBHOOK_URL}" ]; then
    curl -X POST "$SLACK_WEBHOOK_URL" \
      -H 'Content-Type: application/json' \
      -d "{\"text\":\":white_check_mark: Database backup completed: ${BACKUP_NAME} (${BACKUP_SIZE})\"}"
fi
```

### S3 Backup Verification Script

**File:** `scripts/backup/verify-backups.sh`

```bash
#!/bin/bash
###############################################################################
# BACKUP VERIFICATION SCRIPT
###############################################################################

set -e

BACKUP_BUCKET="${BACKUP_BUCKET:-towncar-backups-prod}"
TODAY=$(date +%Y-%m-%d)

echo "Verifying backups for $TODAY..."

# Check if today's database backup exists
echo "Checking database backup..."
DB_BACKUP=$(aws s3 ls "s3://${BACKUP_BUCKET}/database/${TODAY}/" | wc -l)

if [ "$DB_BACKUP" -eq 0 ]; then
    echo "ERROR: No database backup found for $TODAY"
    exit 1
fi

echo "Database backup: OK ($DB_BACKUP files)"

# Check RDS snapshot
echo "Checking RDS snapshot..."
RDS_SNAPSHOT=$(aws rds describe-db-snapshots \
  --db-instance-identifier towncar-prod-db \
  --query "DBSnapshots[?SnapshotCreateTime>='${TODAY}'] | length(@)")

if [ "$RDS_SNAPSHOT" -eq 0 ]; then
    echo "WARNING: No RDS snapshot found for $TODAY"
else
    echo "RDS snapshot: OK"
fi

# Check S3 replication
echo "Checking S3 replication..."
aws s3api get-bucket-replication --bucket towncar-storage-prod > /dev/null
echo "S3 replication: OK"

# Check parameter backup
echo "Checking parameter backup..."
PARAM_BACKUP=$(aws s3 ls "s3://${BACKUP_BUCKET}/parameters/" | grep "$TODAY" | wc -l)

if [ "$PARAM_BACKUP" -eq 0 ]; then
    echo "WARNING: No parameter backup found for $TODAY"
else
    echo "Parameter backup: OK"
fi

echo "Backup verification completed!"
```

### Cron Job Configuration

```cron
# Database backup - Daily at 2:00 AM UTC
0 2 * * * /home/ubuntu/scripts/backup/backup-database.sh >> /var/log/towncar/backup.log 2>&1

# Backup verification - Daily at 3:00 AM UTC
0 3 * * * /home/ubuntu/scripts/backup/verify-backups.sh >> /var/log/towncar/backup-verify.log 2>&1

# Parameter Store backup - Daily at 2:15 AM UTC
15 2 * * * /home/ubuntu/scripts/backup/backup-parameters.sh >> /var/log/towncar/backup.log 2>&1
```

---

## Manual Backup Procedures

### 1. Manual Database Backup

```bash
# Create timestamp
TIMESTAMP=$(date +%Y%m%d_%H%M%S)

# Create backup
pg_dump "$DATABASE_URL" | gzip > "backup_${TIMESTAMP}.sql.gz"

# Upload to S3
aws s3 cp "backup_${TIMESTAMP}.sql.gz" \
  "s3://towncar-backups-prod/manual/database/backup_${TIMESTAMP}.sql.gz"

# Create RDS snapshot
aws rds create-db-snapshot \
  --db-instance-identifier towncar-prod-db \
  --db-snapshot-identifier "manual-backup-${TIMESTAMP}"
```

### 2. Manual S3 Backup

```bash
# Sync entire bucket to backup location
aws s3 sync s3://towncar-storage-prod s3://towncar-backups-prod/s3/manual/

# Or create a point-in-time copy
aws s3 sync s3://towncar-storage-prod s3://towncar-backups-prod/s3/${TIMESTAMP}/
```

### 3. Manual Configuration Backup

```bash
# Export all Parameter Store values
aws ssm get-parameters-by-path \
  --path "/towncar/prod" \
  --recursive \
  --with-decryption > parameters_backup_${TIMESTAMP}.json

# Upload to S3
aws s3 cp parameters_backup_${TIMESTAMP}.json \
  "s3://towncar-backups-prod/manual/parameters/parameters_backup_${TIMESTAMP}.json" \
  --sse aws:kms
```

---

## Restore Procedures

### 1. Database Restore

#### Option A: Restore from S3 Backup

```bash
# List available backups
aws s3 ls s3://towncar-backups-prod/database/ --recursive | grep .sql.gz

# Download backup
BACKUP_FILE="towncar_backup_20251030_120000.sql.gz"
aws s3 cp "s3://towncar-backups-prod/database/2025-10-30/${BACKUP_FILE}" .

# Decompress
gunzip "$BACKUP_FILE"

# Restore to database
psql "$DATABASE_URL" < "${BACKUP_FILE%.gz}"

# Verify restore
psql "$DATABASE_URL" -c "SELECT COUNT(*) FROM users;"
```

#### Option B: Restore from RDS Snapshot

```bash
# List snapshots
aws rds describe-db-snapshots \
  --db-instance-identifier towncar-prod-db \
  --query 'DBSnapshots[*].[DBSnapshotIdentifier,SnapshotCreateTime]' \
  --output table

# Restore from snapshot (creates new instance)
aws rds restore-db-instance-from-db-snapshot \
  --db-instance-identifier towncar-prod-db-restored \
  --db-snapshot-identifier towncar-prod-20251030 \
  --db-instance-class db.t3.medium \
  --publicly-accessible false

# Wait for restoration to complete
aws rds wait db-instance-available \
  --db-instance-identifier towncar-prod-db-restored

# Update application to point to restored database
# Or copy data from restored instance to original
```

#### Option C: Point-in-Time Recovery

```bash
# Restore to specific point in time
aws rds restore-db-instance-to-point-in-time \
  --source-db-instance-identifier towncar-prod-db \
  --target-db-instance-identifier towncar-prod-db-pitr \
  --restore-time "2025-10-30T10:30:00Z" \
  --db-instance-class db.t3.medium

# Wait for restoration
aws rds wait db-instance-available \
  --db-instance-identifier towncar-prod-db-pitr
```

### 2. S3 File Restore

#### Restore Deleted Files

```bash
# List versions of deleted file
aws s3api list-object-versions \
  --bucket towncar-storage-prod \
  --prefix "uploads/user-123/profile.jpg"

# Restore specific version
aws s3api copy-object \
  --copy-source "towncar-storage-prod/uploads/user-123/profile.jpg?versionId=abc123" \
  --bucket towncar-storage-prod \
  --key "uploads/user-123/profile.jpg"
```

#### Restore from Cross-Region Replica

```bash
# Sync from replica bucket
aws s3 sync s3://towncar-storage-prod-replica/ s3://towncar-storage-prod/ \
  --source-region us-west-2 \
  --region us-east-1
```

### 3. Configuration Restore

```bash
# Download parameter backup
aws s3 cp "s3://towncar-backups-prod/parameters/parameters_backup_20251030.json" .

# Parse and restore parameters
cat parameters_backup_20251030.json | jq -r '.Parameters[] |
  "aws ssm put-parameter --name \(.Name) --value '\''\(.Value)'\'' --type \(.Type) --overwrite"' |
  bash
```

---

## Disaster Recovery Scenarios

### Scenario 1: Database Failure

**Symptoms:**
- Database connection errors
- Application cannot read/write data

**Recovery Steps:**

1. **Assess the situation** (2 minutes)
   ```bash
   # Check database status
   aws rds describe-db-instances \
     --db-instance-identifier towncar-prod-db \
     --query 'DBInstances[0].DBInstanceStatus'
   ```

2. **Promote Read Replica** (5 minutes)
   ```bash
   # Promote replica to primary
   aws rds promote-read-replica \
     --db-instance-identifier towncar-prod-db-replica

   # Wait for promotion
   aws rds wait db-instance-available \
     --db-instance-identifier towncar-prod-db-replica
   ```

3. **Update Application** (3 minutes)
   ```bash
   # Get new endpoint
   NEW_ENDPOINT=$(aws rds describe-db-instances \
     --db-instance-identifier towncar-prod-db-replica \
     --query 'DBInstances[0].Endpoint.Address' \
     --output text)

   # Update DATABASE_URL in Parameter Store
   aws ssm put-parameter \
     --name "/towncar/prod/database/url" \
     --value "postgresql://user:pass@${NEW_ENDPOINT}:5432/towncar_prod" \
     --overwrite

   # Restart application
   pm2 restart towncar-api
   ```

4. **Verify Recovery** (2 minutes)
   ```bash
   # Test database connection
   psql "postgresql://user:pass@${NEW_ENDPOINT}:5432/towncar_prod" -c "SELECT 1;"

   # Test API health
   curl https://api.towncar.com/health
   ```

**Total RTO:** ~15 minutes

### Scenario 2: Region Failure

**Symptoms:**
- Entire AWS region unavailable
- All services in region down

**Recovery Steps:**

1. **Activate DR Region** (5 minutes)
   ```bash
   # Verify replica region status
   aws rds describe-db-instances \
     --region us-west-2 \
     --db-instance-identifier towncar-prod-db-replica

   # Verify S3 replica
   aws s3 ls s3://towncar-storage-prod-replica/ --region us-west-2
   ```

2. **Deploy Application to DR Region** (15 minutes)
   ```bash
   # Deploy to EC2 instances in us-west-2
   cd town-car-backend
   ./scripts/deploy/deploy-backend.sh production
   ```

3. **Update DNS** (5 minutes)
   ```bash
   # Update Route 53 to point to DR region
   aws route53 change-resource-record-sets \
     --hosted-zone-id Z1234567890ABC \
     --change-batch file://update-dns-dr.json
   ```

4. **Verify Services** (5 minutes)
   ```bash
   # Test API
   curl https://api.towncar.com/health

   # Test database
   psql "$DR_DATABASE_URL" -c "SELECT COUNT(*) FROM users;"
   ```

**Total RTO:** ~30 minutes

### Scenario 3: Data Corruption

**Symptoms:**
- Incorrect data in database
- Data integrity issues

**Recovery Steps:**

1. **Identify Corruption Timestamp** (10 minutes)
   - Review application logs
   - Check database logs
   - Identify last known good state

2. **Stop Application** (2 minutes)
   ```bash
   # Stop all application instances
   pm2 stop towncar-api
   ```

3. **Restore Database to Point-in-Time** (20 minutes)
   ```bash
   # Restore to before corruption
   aws rds restore-db-instance-to-point-in-time \
     --source-db-instance-identifier towncar-prod-db \
     --target-db-instance-identifier towncar-prod-db-restored \
     --restore-time "2025-10-30T09:00:00Z"

   # Wait for restoration
   aws rds wait db-instance-available \
     --db-instance-identifier towncar-prod-db-restored
   ```

4. **Validate Data** (10 minutes)
   ```bash
   # Connect to restored database
   psql "postgresql://...restored..." -c "SELECT COUNT(*) FROM users;"

   # Run data integrity checks
   npm run validate-data
   ```

5. **Switch to Restored Database** (5 minutes)
   ```bash
   # Update application config
   # Restart application
   pm2 start towncar-api
   ```

**Total RTO:** ~50 minutes

### Scenario 4: Accidental Data Deletion

**Symptoms:**
- User reports missing data
- Specific records deleted

**Recovery Steps:**

1. **Identify Deletion Time** (5 minutes)
   - Check application logs
   - Review audit trails

2. **Extract Deleted Data** (15 minutes)
   ```bash
   # Download backup from before deletion
   aws s3 cp "s3://towncar-backups-prod/database/2025-10-30/backup.sql.gz" .

   # Extract relevant data
   zcat backup.sql.gz | psql temp_db
   psql temp_db -c "SELECT * FROM users WHERE id = 123;"
   ```

3. **Restore Specific Data** (10 minutes)
   ```bash
   # Export specific records
   psql temp_db -c "COPY (SELECT * FROM users WHERE id IN (123, 456)) TO '/tmp/restore.csv' CSV HEADER;"

   # Import to production
   psql "$DATABASE_URL" -c "\COPY users FROM '/tmp/restore.csv' CSV HEADER;"
   ```

4. **Verify Restoration** (5 minutes)
   ```bash
   # Check restored data
   psql "$DATABASE_URL" -c "SELECT * FROM users WHERE id IN (123, 456);"
   ```

**Total RTO:** ~35 minutes

---

## Testing & Validation

### Quarterly DR Drill Schedule

| Quarter | Test Type | Scope |
|---------|-----------|-------|
| Q1 | Database Restore | Full restore from backup |
| Q2 | Region Failover | Failover to DR region |
| Q3 | Point-in-Time Recovery | PITR to specific timestamp |
| Q4 | Full DR Exercise | Complete disaster recovery |

### DR Drill Checklist

#### Pre-Drill
- [ ] Schedule drill with team
- [ ] Notify stakeholders
- [ ] Prepare test environment
- [ ] Review procedures
- [ ] Assign roles

#### During Drill
- [ ] Start timer
- [ ] Follow DR procedures
- [ ] Document each step
- [ ] Record issues encountered
- [ ] Note time for each phase

#### Post-Drill
- [ ] Stop timer
- [ ] Verify all services restored
- [ ] Conduct team retrospective
- [ ] Document lessons learned
- [ ] Update procedures
- [ ] Create action items

### Backup Validation

**Weekly:**
- [ ] Verify automated backups completed
- [ ] Check backup file integrity
- [ ] Verify S3 replication
- [ ] Review backup logs

**Monthly:**
- [ ] Test restore from backup
- [ ] Validate data integrity
- [ ] Check retention policies
- [ ] Review storage costs

**Quarterly:**
- [ ] Full DR drill
- [ ] Review and update procedures
- [ ] Test all recovery scenarios
- [ ] Update contact information

---

## Contact Information

### Emergency Contacts

| Role | Name | Phone | Email |
|------|------|-------|-------|
| On-Call Engineer | TBD | +1-XXX-XXX-XXXX | oncall@towncar.com |
| DevOps Lead | TBD | +1-XXX-XXX-XXXX | devops-lead@towncar.com |
| CTO | TBD | +1-XXX-XXX-XXXX | cto@towncar.com |
| Database Admin | TBD | +1-XXX-XXX-XXXX | dba@towncar.com |

### Escalation Path

1. **Level 1:** On-Call Engineer (immediate)
2. **Level 2:** DevOps Lead (if not resolved in 15 min)
3. **Level 3:** CTO (if not resolved in 30 min)
4. **Level 4:** CEO (major incident)

### External Support

- **AWS Support:** AWS Support Console (Business/Enterprise)
- **Database Vendor:** support@postgresql.org
- **Third-Party Services:** Check respective support portals

---

## Appendix

### A. Backup File Naming Convention

```
{service}_backup_{timestamp}.{extension}
Example: towncar_backup_20251030_120000.sql.gz
```

### B. S3 Bucket Structure

```
towncar-backups-prod/
├── database/
│   ├── 2025-10-30/
│   │   ├── towncar_backup_20251030_020000.sql.gz
│   │   └── towncar_backup_20251030_140000.sql.gz
│   └── 2025-10-29/
├── parameters/
│   ├── parameters_20251030_021500.json
│   └── parameters_20251029_021500.json
├── s3/
│   └── 2025-10-30/
└── manual/
    ├── database/
    ├── parameters/
    └── s3/
```

### C. Backup Costs

| Component | Monthly Cost (Est.) |
|-----------|-------------------|
| S3 Storage (Standard-IA) | $15 |
| S3 Cross-Region Replication | $10 |
| RDS Automated Backups | $8 |
| Parameter Store Backups | $2 |
| **Total** | **~$35/month** |

---

**Document Version:** 1.0.0
**Last Review:** 2025-10-30
**Next Review:** 2025-11-30
**Next DR Drill:** 2026-01-30
