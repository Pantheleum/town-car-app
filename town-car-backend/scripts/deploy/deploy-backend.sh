#!/bin/bash

###############################################################################
# TOWN CAR - BACKEND DEPLOYMENT SCRIPT
###############################################################################
# This script automates the deployment of the Town Car backend API to production
#
# Prerequisites:
# - Node.js 18+ installed
# - PostgreSQL database accessible
# - All environment variables configured
# - Deployment credentials set up
#
# Usage: ./deploy-backend.sh [environment]
# Example: ./deploy-backend.sh production
#
# Author: Town Car DevOps Team
# Last Updated: 2025-10-30
###############################################################################

set -e  # Exit on any error
set -u  # Exit on undefined variable
set -o pipefail  # Exit on pipe failure

###############################################################################
# CONFIGURATION
###############################################################################

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Script directory
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"

# Environment (default: production)
ENVIRONMENT="${1:-production}"

# Deployment settings
DEPLOY_USER="${DEPLOY_USER:-ubuntu}"
DEPLOY_HOST="${DEPLOY_HOST:-api.towncar.com}"
DEPLOY_PATH="${DEPLOY_PATH:-/var/www/towncar-api}"
PM2_APP_NAME="${PM2_APP_NAME:-towncar-api}"

# Health check settings
HEALTH_CHECK_URL="${HEALTH_CHECK_URL:-https://api.towncar.com/health}"
HEALTH_CHECK_RETRIES=5
HEALTH_CHECK_DELAY=10

# Backup settings
BACKUP_ENABLED="${BACKUP_ENABLED:-true}"
BACKUP_KEEP_LAST=5

###############################################################################
# HELPER FUNCTIONS
###############################################################################

# Print colored messages
print_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

print_step() {
    echo ""
    echo -e "${GREEN}==>${NC} $1"
    echo ""
}

# Check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Validate prerequisites
validate_prerequisites() {
    print_step "Validating prerequisites..."

    local missing_deps=()

    # Check Node.js
    if ! command_exists node; then
        missing_deps+=("node")
    else
        NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
        if [ "$NODE_VERSION" -lt 18 ]; then
            print_error "Node.js version must be 18 or higher. Current: $(node -v)"
            exit 1
        fi
        print_info "Node.js version: $(node -v)"
    fi

    # Check npm
    if ! command_exists npm; then
        missing_deps+=("npm")
    else
        print_info "npm version: $(npm -v)"
    fi

    # Check required commands
    for cmd in git curl psql; do
        if ! command_exists "$cmd"; then
            missing_deps+=("$cmd")
        fi
    done

    if [ ${#missing_deps[@]} -gt 0 ]; then
        print_error "Missing required dependencies: ${missing_deps[*]}"
        exit 1
    fi

    print_success "All prerequisites validated"
}

# Check environment variables
validate_environment() {
    print_step "Validating environment variables..."

    local required_vars=(
        "DATABASE_URL"
        "JWT_SECRET"
        "STRIPE_SECRET_KEY"
        "FIREBASE_PROJECT_ID"
        "SENDGRID_API_KEY"
    )

    local missing_vars=()

    for var in "${required_vars[@]}"; do
        if [ -z "${!var:-}" ]; then
            missing_vars+=("$var")
        fi
    done

    if [ ${#missing_vars[@]} -gt 0 ]; then
        print_error "Missing required environment variables: ${missing_vars[*]}"
        print_info "Please set these variables in .env.production"
        exit 1
    fi

    # Validate NODE_ENV
    if [ "$NODE_ENV" != "production" ]; then
        print_warning "NODE_ENV is not set to 'production'. Current: $NODE_ENV"
        read -p "Continue anyway? (y/N) " -n 1 -r
        echo
        if [[ ! $REPLY =~ ^[Yy]$ ]]; then
            exit 1
        fi
    fi

    print_success "Environment variables validated"
}

# Run tests
run_tests() {
    print_step "Running tests..."

    cd "$PROJECT_ROOT"

    print_info "Installing test dependencies..."
    npm ci --prefer-offline --no-audit

    print_info "Running unit tests..."
    npm test -- --coverage --maxWorkers=4

    if [ $? -ne 0 ]; then
        print_error "Tests failed. Deployment aborted."
        exit 1
    fi

    print_success "All tests passed"
}

# Run linting
run_lint() {
    print_step "Running linter..."

    cd "$PROJECT_ROOT"

    npm run lint

    if [ $? -ne 0 ]; then
        print_error "Linting failed. Please fix errors before deploying."
        exit 1
    fi

    print_success "Code linting passed"
}

# Run security audit
run_security_audit() {
    print_step "Running security audit..."

    cd "$PROJECT_ROOT"

    print_info "Checking for vulnerabilities..."
    npm audit --production --audit-level=high

    if [ $? -ne 0 ]; then
        print_warning "Security vulnerabilities found!"
        print_info "Run 'npm audit fix' to fix automatically"
        read -p "Continue deployment? (y/N) " -n 1 -r
        echo
        if [[ ! $REPLY =~ ^[Yy]$ ]]; then
            exit 1
        fi
    fi

    print_success "Security audit completed"
}

# Build application
build_application() {
    print_step "Building application..."

    cd "$PROJECT_ROOT"

    # Install production dependencies
    print_info "Installing production dependencies..."
    npm ci --production --prefer-offline --no-audit

    # Generate Prisma Client
    print_info "Generating Prisma Client..."
    npx prisma generate

    # Additional build steps if needed
    # npm run build

    print_success "Application built successfully"
}

# Create backup
create_backup() {
    if [ "$BACKUP_ENABLED" != "true" ]; then
        print_info "Backup disabled, skipping..."
        return
    fi

    print_step "Creating backup..."

    local timestamp=$(date +%Y%m%d_%H%M%S)
    local backup_name="towncar_backup_${timestamp}"

    # Database backup
    print_info "Backing up database..."
    pg_dump "$DATABASE_URL" | gzip > "${backup_name}_db.sql.gz"

    # Upload to S3 if configured
    if [ -n "${AWS_S3_BUCKET_BACKUPS:-}" ]; then
        print_info "Uploading backup to S3..."
        aws s3 cp "${backup_name}_db.sql.gz" "s3://${AWS_S3_BUCKET_BACKUPS}/database/${backup_name}_db.sql.gz"
        rm "${backup_name}_db.sql.gz"
    fi

    # Clean old backups (keep last N)
    if [ -n "${AWS_S3_BUCKET_BACKUPS:-}" ]; then
        print_info "Cleaning old backups (keeping last $BACKUP_KEEP_LAST)..."
        aws s3 ls "s3://${AWS_S3_BUCKET_BACKUPS}/database/" | sort | head -n -$BACKUP_KEEP_LAST | awk '{print $4}' | \
            xargs -I {} aws s3 rm "s3://${AWS_S3_BUCKET_BACKUPS}/database/{}"
    fi

    print_success "Backup created successfully"
}

# Run database migrations
run_migrations() {
    print_step "Running database migrations..."

    cd "$PROJECT_ROOT"

    print_info "Applying migrations..."
    npx prisma migrate deploy

    if [ $? -ne 0 ]; then
        print_error "Database migrations failed!"
        print_error "Please review and fix migrations before continuing."
        exit 1
    fi

    print_success "Database migrations completed"
}

# Deploy application
deploy_application() {
    print_step "Deploying application..."

    cd "$PROJECT_ROOT"

    # Method 1: Deploy with PM2 (if using PM2)
    if command_exists pm2; then
        print_info "Deploying with PM2..."

        # Stop existing process
        pm2 stop "$PM2_APP_NAME" || true

        # Start/restart application
        pm2 start src/server.js --name "$PM2_APP_NAME" --env production

        # Save PM2 process list
        pm2 save

        print_success "Application deployed with PM2"

    # Method 2: Deploy with Docker (if using Docker)
    elif command_exists docker; then
        print_info "Deploying with Docker..."

        # Build Docker image
        docker build -t towncar-api:latest .

        # Stop existing container
        docker stop towncar-api || true
        docker rm towncar-api || true

        # Run new container
        docker run -d \
            --name towncar-api \
            -p 5000:5000 \
            --env-file .env.production \
            --restart unless-stopped \
            towncar-api:latest

        print_success "Application deployed with Docker"

    # Method 3: Manual deployment
    else
        print_info "Starting application manually..."

        # Kill existing process
        pkill -f "node src/server.js" || true

        # Start new process
        nohup node src/server.js > /var/log/towncar/app.log 2>&1 &

        print_success "Application started"
    fi
}

# Run health check
run_health_check() {
    print_step "Running health check..."

    local attempt=1
    local max_attempts=$HEALTH_CHECK_RETRIES

    while [ $attempt -le $max_attempts ]; do
        print_info "Health check attempt $attempt/$max_attempts..."

        # Wait before checking
        sleep $HEALTH_CHECK_DELAY

        # Perform health check
        if curl -f -s -o /dev/null "$HEALTH_CHECK_URL"; then
            print_success "Health check passed!"

            # Get detailed health info
            print_info "Health check response:"
            curl -s "$HEALTH_CHECK_URL" | jq '.' || curl -s "$HEALTH_CHECK_URL"

            return 0
        fi

        print_warning "Health check failed (attempt $attempt/$max_attempts)"
        attempt=$((attempt + 1))
    done

    print_error "Health check failed after $max_attempts attempts!"
    print_error "Application may not be running correctly."
    exit 1
}

# Post-deployment tasks
post_deployment() {
    print_step "Running post-deployment tasks..."

    # Clear cache if using Redis
    if [ -n "${REDIS_HOST:-}" ]; then
        print_info "Clearing Redis cache..."
        redis-cli -h "$REDIS_HOST" -p "${REDIS_PORT:-6379}" FLUSHALL || print_warning "Failed to clear cache"
    fi

    # Warm up cache
    print_info "Warming up cache..."
    curl -s "$HEALTH_CHECK_URL" > /dev/null || true

    # Send deployment notification
    if [ -n "${SLACK_WEBHOOK_URL:-}" ]; then
        print_info "Sending deployment notification..."
        curl -X POST -H 'Content-type: application/json' \
            --data "{\"text\":\"🚀 Town Car API deployed to $ENVIRONMENT successfully!\"}" \
            "$SLACK_WEBHOOK_URL" || print_warning "Failed to send notification"
    fi

    print_success "Post-deployment tasks completed"
}

# Rollback function
rollback() {
    print_error "Deployment failed! Rolling back..."

    if command_exists pm2; then
        pm2 restart "$PM2_APP_NAME" || true
    fi

    # Additional rollback steps
    # Restore database backup if needed
    # Restore previous code version

    print_error "Rollback initiated. Please check logs and fix issues."
    exit 1
}

###############################################################################
# MAIN DEPLOYMENT FLOW
###############################################################################

main() {
    print_info "=========================================="
    print_info "  TOWN CAR BACKEND DEPLOYMENT"
    print_info "=========================================="
    print_info "Environment: $ENVIRONMENT"
    print_info "Timestamp: $(date)"
    print_info "=========================================="
    echo ""

    # Trap errors and rollback
    trap rollback ERR

    # Load environment variables
    if [ -f "$PROJECT_ROOT/.env.$ENVIRONMENT" ]; then
        print_info "Loading environment variables from .env.$ENVIRONMENT"
        set -a
        source "$PROJECT_ROOT/.env.$ENVIRONMENT"
        set +a
    else
        print_warning "Environment file .env.$ENVIRONMENT not found"
    fi

    # Run deployment steps
    validate_prerequisites
    validate_environment
    run_tests
    run_lint
    run_security_audit
    create_backup
    build_application
    run_migrations
    deploy_application
    run_health_check
    post_deployment

    # Deployment success
    echo ""
    print_success "=========================================="
    print_success "  DEPLOYMENT COMPLETED SUCCESSFULLY!"
    print_success "=========================================="
    print_success "Environment: $ENVIRONMENT"
    print_success "API URL: $HEALTH_CHECK_URL"
    print_success "Timestamp: $(date)"
    print_success "=========================================="
    echo ""

    print_info "Next steps:"
    print_info "1. Monitor logs: pm2 logs $PM2_APP_NAME"
    print_info "2. Check metrics: pm2 monit"
    print_info "3. View status: pm2 status"
    print_info "4. Test API endpoints"
    print_info "5. Notify team of successful deployment"
}

# Run main function
main "$@"
