#!/bin/bash
set -e

echo "📊 Running Production Database Migration"
echo "========================================="
echo ""

# Color codes
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Check if .env.production exists
if [ ! -f .env.production ]; then
    echo -e "${RED}Error: .env.production file not found${NC}"
    echo "Please create .env.production with production database credentials"
    exit 1
fi

# Load production environment variables
export $(grep -v '^#' .env.production | xargs)

echo -e "${YELLOW}Step 1: Backing up existing database (if any)...${NC}"
if [ -f "./scripts/backup-database.sh" ]; then
    ./scripts/backup-database.sh || echo "No existing database to backup"
else
    echo "Backup script not found, skipping backup"
fi

echo ""
echo -e "${YELLOW}Step 2: Checking Prisma configuration...${NC}"
npx prisma validate

echo ""
echo -e "${YELLOW}Step 3: Generating Prisma Client...${NC}"
npx prisma generate

echo ""
echo -e "${YELLOW}Step 4: Checking migration status...${NC}"
npx prisma migrate status || true

echo ""
echo -e "${YELLOW}Step 5: Deploying migrations...${NC}"
echo -e "${RED}WARNING: This will apply all pending migrations to the production database!${NC}"
read -p "Continue? (yes/no): " confirm

if [ "$confirm" != "yes" ]; then
    echo "Migration cancelled"
    exit 1
fi

npx prisma migrate deploy

echo ""
echo -e "${YELLOW}Step 6: Verifying migration status...${NC}"
npx prisma migrate status

echo ""
echo -e "${YELLOW}Step 7: Seeding production data...${NC}"
read -p "Seed initial production data (admin user, services)? (yes/no): " seed_confirm

if [ "$seed_confirm" == "yes" ]; then
    node scripts/seed-production.js
fi

echo ""
echo -e "${GREEN}✅ Production database migration complete!${NC}"
echo ""
echo "Next steps:"
echo "  1. Verify data integrity"
echo "  2. Run smoke tests"
echo "  3. Deploy backend application"
echo ""
