#!/bin/bash
set -e

echo "🔨 Building Backend for Production"
echo "==================================="
echo ""

# Color codes
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

echo -e "${YELLOW}Step 1: Cleaning previous builds...${NC}"
rm -rf node_modules
rm -rf dist

echo ""
echo -e "${YELLOW}Step 2: Installing production dependencies...${NC}"
npm ci --production=false

echo ""
echo -e "${YELLOW}Step 3: Running linting...${NC}"
npm run lint || echo -e "${RED}Linting warnings found${NC}"

echo ""
echo -e "${YELLOW}Step 4: Generating Prisma client...${NC}"
npx prisma generate

echo ""
echo -e "${YELLOW}Step 5: Running tests...${NC}"
npm test

echo ""
echo -e "${YELLOW}Step 6: Building TypeScript (if applicable)...${NC}"
if [ -f "tsconfig.json" ]; then
    npm run build
else
    echo "No TypeScript configuration found, skipping build step"
fi

echo ""
echo -e "${YELLOW}Step 7: Removing dev dependencies...${NC}"
npm prune --production

echo ""
echo -e "${YELLOW}Step 8: Creating deployment package...${NC}"
mkdir -p deploy
tar -czf deploy/towncar-backend-$(date +%Y%m%d_%H%M%S).tar.gz \
    --exclude=node_modules/.cache \
    --exclude=.git \
    --exclude=tests \
    --exclude=*.test.js \
    --exclude=deploy \
    node_modules/ \
    src/ \
    prisma/ \
    package.json \
    package-lock.json \
    ecosystem.config.js

echo ""
echo -e "${GREEN}✅ Production build complete!${NC}"
echo ""
echo "Deployment package created in: deploy/"
ls -lh deploy/*.tar.gz
echo ""
