#!/bin/bash
set -e

echo "💾 Setting up Automated Backups"
echo "================================"
echo ""

# Color codes
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Get AWS region
read -p "Enter AWS region (default: us-east-1): " aws_region
aws_region=${aws_region:-us-east-1}

# Get database identifier
read -p "Enter RDS database identifier: " db_identifier

# Get S3 backup bucket
read -p "Enter S3 backup bucket name: " backup_bucket

echo ""
echo -e "${YELLOW}Configuring RDS automated backups...${NC}"

# Configure RDS automated backups
aws rds modify-db-instance \
    --db-instance-identifier $db_identifier \
    --backup-retention-period 30 \
    --preferred-backup-window "03:00-04:00" \
    --region $aws_region

echo -e "${GREEN}✅ RDS automated backups configured (30-day retention)${NC}"

echo ""
echo -e "${YELLOW}Setting up S3 bucket versioning...${NC}"

# Enable versioning on S3 bucket
aws s3api put-bucket-versioning \
    --bucket $backup_bucket \
    --versioning-configuration Status=Enabled \
    --region $aws_region

echo -e "${GREEN}✅ S3 versioning enabled${NC}"

echo ""
echo -e "${YELLOW}Configuring S3 lifecycle policies...${NC}"

# Create lifecycle policy
cat > /tmp/lifecycle-policy.json <<EOF
{
    "Rules": [
        {
            "Id": "DeleteOldBackups",
            "Status": "Enabled",
            "Filter": {
                "Prefix": "backups/"
            },
            "Transitions": [
                {
                    "Days": 30,
                    "StorageClass": "STANDARD_IA"
                },
                {
                    "Days": 90,
                    "StorageClass": "GLACIER"
                }
            ],
            "Expiration": {
                "Days": 365
            }
        },
        {
            "Id": "DeleteOldLogs",
            "Status": "Enabled",
            "Filter": {
                "Prefix": "logs/"
            },
            "Expiration": {
                "Days": 90
            }
        }
    ]
}
EOF

aws s3api put-bucket-lifecycle-configuration \
    --bucket $backup_bucket \
    --lifecycle-configuration file:///tmp/lifecycle-policy.json \
    --region $aws_region

echo -e "${GREEN}✅ S3 lifecycle policies configured${NC}"

echo ""
echo -e "${YELLOW}Creating database backup script...${NC}"

# Create backup script
mkdir -p scripts
cat > scripts/backup-database.sh <<'EOF'
#!/bin/bash
set -e

# Configuration
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_DIR="/tmp/backups"
S3_BUCKET="your-backup-bucket"
DB_NAME="towncar"

# Create backup directory
mkdir -p $BACKUP_DIR

# Backup database
echo "Creating database backup..."
pg_dump $DATABASE_URL > $BACKUP_DIR/towncar_backup_$TIMESTAMP.sql

# Compress backup
echo "Compressing backup..."
gzip $BACKUP_DIR/towncar_backup_$TIMESTAMP.sql

# Upload to S3
echo "Uploading to S3..."
aws s3 cp $BACKUP_DIR/towncar_backup_$TIMESTAMP.sql.gz s3://$S3_BUCKET/backups/database/

# Cleanup local backup
rm $BACKUP_DIR/towncar_backup_$TIMESTAMP.sql.gz

echo "✅ Backup complete: towncar_backup_$TIMESTAMP.sql.gz"
EOF

chmod +x scripts/backup-database.sh

echo -e "${GREEN}✅ Backup script created: scripts/backup-database.sh${NC}"

echo ""
echo -e "${YELLOW}Setting up backup cron job...${NC}"

# Add cron job for daily backups
CRON_JOB="0 2 * * * /bin/bash $(pwd)/scripts/backup-database.sh >> /var/log/towncar-backup.log 2>&1"

# Check if cron job already exists
if ! crontab -l 2>/dev/null | grep -q "backup-database.sh"; then
    (crontab -l 2>/dev/null; echo "$CRON_JOB") | crontab -
    echo -e "${GREEN}✅ Cron job added (daily at 2:00 AM)${NC}"
else
    echo -e "${YELLOW}Cron job already exists${NC}"
fi

echo ""
echo -e "${YELLOW}Configuring cross-region replication...${NC}"
echo ""
echo "To enable cross-region replication:"
echo "  1. Create a replication bucket in another region"
echo "  2. Run: aws s3api put-bucket-replication --bucket $backup_bucket --replication-configuration file://replication-config.json"
echo ""
echo "Sample replication-config.json:"
cat > /tmp/replication-config-sample.json <<EOF
{
    "Role": "arn:aws:iam::ACCOUNT-ID:role/s3-replication-role",
    "Rules": [
        {
            "Status": "Enabled",
            "Priority": 1,
            "DeleteMarkerReplication": { "Status": "Enabled" },
            "Filter": {},
            "Destination": {
                "Bucket": "arn:aws:s3:::backup-bucket-replica",
                "ReplicationTime": {
                    "Status": "Enabled",
                    "Time": { "Minutes": 15 }
                },
                "Metrics": {
                    "Status": "Enabled",
                    "EventThreshold": { "Minutes": 15 }
                }
            }
        }
    ]
}
EOF

echo ""
echo -e "${GREEN}✅ Automated backup setup complete!${NC}"
echo ""
echo "Backup Configuration:"
echo "  - RDS automated backups: 30 days retention"
echo "  - RDS backup window: 03:00-04:00 UTC"
echo "  - S3 versioning: Enabled"
echo "  - S3 lifecycle: 30d->IA, 90d->Glacier, 365d->Delete"
echo "  - Database backup script: scripts/backup-database.sh"
echo "  - Backup schedule: Daily at 2:00 AM (cron)"
echo "  - Backup destination: s3://$backup_bucket/backups/"
echo ""
echo "Next steps:"
echo "  1. Test backup: ./scripts/backup-database.sh"
echo "  2. Test restore procedure"
echo "  3. Set up cross-region replication (optional)"
echo "  4. Configure backup monitoring alerts"
echo ""
