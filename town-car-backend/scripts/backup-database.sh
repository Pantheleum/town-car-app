#!/bin/bash
set -e

echo "💾 Creating Database Backup"
echo "==========================="
echo ""

# Color codes
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Configuration
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_DIR="${BACKUP_DIR:-./backups}"
S3_BUCKET="${S3_BACKUP_BUCKET:-towncar-backups}"
DB_NAME="towncar"

# Create backup directory
mkdir -p $BACKUP_DIR

echo -e "${YELLOW}Creating database backup...${NC}"

# Check if DATABASE_URL is set
if [ -z "$DATABASE_URL" ]; then
    echo "Error: DATABASE_URL environment variable not set"
    exit 1
fi

# Backup database
pg_dump $DATABASE_URL > $BACKUP_DIR/towncar_backup_$TIMESTAMP.sql

echo -e "${YELLOW}Compressing backup...${NC}"
gzip $BACKUP_DIR/towncar_backup_$TIMESTAMP.sql

# Check if AWS CLI is available and S3_BUCKET is set
if command -v aws &> /dev/null && [ ! -z "$S3_BUCKET" ]; then
    echo -e "${YELLOW}Uploading to S3...${NC}"
    aws s3 cp $BACKUP_DIR/towncar_backup_$TIMESTAMP.sql.gz s3://$S3_BUCKET/backups/database/ || echo "S3 upload failed, backup saved locally"
fi

echo ""
echo -e "${GREEN}✅ Backup complete!${NC}"
echo ""
echo "Backup location: $BACKUP_DIR/towncar_backup_$TIMESTAMP.sql.gz"
if command -v aws &> /dev/null && [ ! -z "$S3_BUCKET" ]; then
    echo "S3 location: s3://$S3_BUCKET/backups/database/towncar_backup_$TIMESTAMP.sql.gz"
fi
echo ""
echo "To restore this backup:"
echo "  gunzip $BACKUP_DIR/towncar_backup_$TIMESTAMP.sql.gz"
echo "  psql \$DATABASE_URL < $BACKUP_DIR/towncar_backup_$TIMESTAMP.sql"
echo ""
