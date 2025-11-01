#!/bin/bash
set -e

echo "🚀 Deploying Backend to Production"
echo "===================================="
echo ""

# Color codes
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

# Configuration
DEPLOY_USER="${DEPLOY_USER:-deploy}"
DEPLOY_HOST="${DEPLOY_HOST:-api.towncar.com}"
DEPLOY_PATH="${DEPLOY_PATH:-/var/www/towncar-api}"
BACKUP_PATH="${BACKUP_PATH:-/var/www/backups}"

echo -e "${YELLOW}Deployment Configuration:${NC}"
echo "  User: $DEPLOY_USER"
echo "  Host: $DEPLOY_HOST"
echo "  Path: $DEPLOY_PATH"
echo ""

read -p "Continue with deployment? (yes/no): " confirm
if [ "$confirm" != "yes" ]; then
    echo "Deployment cancelled"
    exit 0
fi

# Pre-deployment checks
echo ""
echo -e "${YELLOW}Step 1: Pre-deployment checks...${NC}"

# Check if deployment package exists
if [ ! -d "deploy" ] || [ -z "$(ls -A deploy/*.tar.gz 2>/dev/null)" ]; then
    echo -e "${RED}No deployment package found. Run build-production.sh first${NC}"
    exit 1
fi

PACKAGE=$(ls -t deploy/*.tar.gz | head -1)
echo "Deployment package: $PACKAGE"

# Test SSH connection
echo ""
echo -e "${YELLOW}Step 2: Testing SSH connection...${NC}"
ssh -o ConnectTimeout=10 $DEPLOY_USER@$DEPLOY_HOST "echo 'SSH connection successful'" || {
    echo -e "${RED}SSH connection failed${NC}"
    exit 1
}

# Create backup of current deployment
echo ""
echo -e "${YELLOW}Step 3: Creating backup of current deployment...${NC}"
ssh $DEPLOY_USER@$DEPLOY_HOST "
    mkdir -p $BACKUP_PATH
    if [ -d $DEPLOY_PATH ]; then
        TIMESTAMP=\$(date +%Y%m%d_%H%M%S)
        tar -czf $BACKUP_PATH/backup_\$TIMESTAMP.tar.gz -C $DEPLOY_PATH . || true
        echo 'Backup created: backup_\$TIMESTAMP.tar.gz'
    fi
"

# Upload deployment package
echo ""
echo -e "${YELLOW}Step 4: Uploading deployment package...${NC}"
scp $PACKAGE $DEPLOY_USER@$DEPLOY_HOST:/tmp/towncar-backend.tar.gz

# Deploy on server
echo ""
echo -e "${YELLOW}Step 5: Deploying on server...${NC}"
ssh $DEPLOY_USER@$DEPLOY_HOST "bash -s" << 'ENDSSH'
    set -e

    DEPLOY_PATH="/var/www/towncar-api"

    # Create deployment directory
    mkdir -p $DEPLOY_PATH

    # Extract package
    echo "Extracting package..."
    cd $DEPLOY_PATH
    tar -xzf /tmp/towncar-backend.tar.gz

    # Verify .env.production exists
    if [ ! -f .env.production ]; then
        echo "ERROR: .env.production not found on server!"
        echo "Please create .env.production with production credentials"
        exit 1
    fi

    # Create logs directory
    mkdir -p logs

    # Set permissions
    chmod -R 755 .
    chmod 600 .env.production

    # Cleanup
    rm /tmp/towncar-backend.tar.gz

    echo "Deployment extracted successfully"
ENDSSH

# Run database migrations
echo ""
echo -e "${YELLOW}Step 6: Running database migrations...${NC}"
read -p "Run database migrations? (yes/no): " migrate_confirm
if [ "$migrate_confirm" == "yes" ]; then
    ssh $DEPLOY_USER@$DEPLOY_HOST "
        cd $DEPLOY_PATH
        source .env.production
        npx prisma migrate deploy
    "
fi

# Restart application with PM2
echo ""
echo -e "${YELLOW}Step 7: Restarting application...${NC}"
ssh $DEPLOY_USER@$DEPLOY_HOST "
    cd $DEPLOY_PATH

    # Check if PM2 is running
    if pm2 list | grep -q towncar-api; then
        echo 'Reloading PM2 processes...'
        pm2 reload ecosystem.config.js --env production
    else
        echo 'Starting PM2 processes...'
        pm2 start ecosystem.config.js --env production
    fi

    # Save PM2 configuration
    pm2 save

    # Setup PM2 startup script
    pm2 startup systemd -u $DEPLOY_USER --hp /home/$DEPLOY_USER
"

# Health check
echo ""
echo -e "${YELLOW}Step 8: Running health check...${NC}"
sleep 5

for i in {1..10}; do
    echo "Health check attempt $i/10..."
    if curl -f -s http://$DEPLOY_HOST:3000/health > /dev/null; then
        echo -e "${GREEN}✅ Health check passed!${NC}"
        break
    fi

    if [ $i -eq 10 ]; then
        echo -e "${RED}Health check failed after 10 attempts${NC}"
        echo "Check application logs for errors"

        read -p "Rollback to previous version? (yes/no): " rollback_confirm
        if [ "$rollback_confirm" == "yes" ]; then
            echo "Rolling back..."
            ssh $DEPLOY_USER@$DEPLOY_HOST "
                cd $DEPLOY_PATH
                LAST_BACKUP=\$(ls -t $BACKUP_PATH/backup_*.tar.gz | head -1)
                if [ -f \"\$LAST_BACKUP\" ]; then
                    rm -rf *
                    tar -xzf \$LAST_BACKUP
                    pm2 reload ecosystem.config.js --env production
                    echo 'Rollback complete'
                else
                    echo 'No backup found for rollback'
                fi
            "
        fi
        exit 1
    fi

    sleep 3
done

# Display logs
echo ""
echo -e "${YELLOW}Step 9: Checking application logs...${NC}"
ssh $DEPLOY_USER@$DEPLOY_HOST "cd $DEPLOY_PATH && pm2 logs towncar-api --lines 20 --nostream"

echo ""
echo -e "${GREEN}✅ Deployment complete!${NC}"
echo ""
echo "Application URLs:"
echo "  API: http://$DEPLOY_HOST:3000"
echo "  Health: http://$DEPLOY_HOST:3000/health"
echo "  Metrics: http://$DEPLOY_HOST:9090/metrics (if enabled)"
echo ""
echo "Useful commands:"
echo "  View logs: ssh $DEPLOY_USER@$DEPLOY_HOST 'cd $DEPLOY_PATH && pm2 logs'"
echo "  Restart: ssh $DEPLOY_USER@$DEPLOY_HOST 'cd $DEPLOY_PATH && pm2 restart all'"
echo "  Status: ssh $DEPLOY_USER@$DEPLOY_HOST 'cd $DEPLOY_PATH && pm2 status'"
echo ""
