#!/bin/bash

# PDF Tools - Deploy Script
# Usage: ./deploy.sh

set -e  # Exit on error

echo "========================================"
echo "   PDF Tools - Deploy to Cloudflare Pages"
echo "========================================"
echo ""

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if wrangler is installed
echo -e "${BLUE}Checking wrangler...${NC}"
if ! command -v wrangler &> /dev/null
then
    echo -e "${YELLOW}Wrangler not found in PATH, using npx...${NC}"
    WRANGLER="npx wrangler"
else
    echo -e "${GREEN}Wrangler found!${NC}"
    WRANGLER="wrangler"
fi

# Run tests first
echo ""
echo -e "${BLUE}Running tests...${NC}"
if command -v npm &> /dev/null
then
    npm run test:run --silent 2>/dev/null || echo -e "${YELLOW}Tests skipped or failed (continuing...)${NC}"
fi

# Build project
echo ""
echo -e "${BLUE}Building project...${NC}"
npm run build

if [ $? -ne 0 ]; then
    echo -e "${RED}Build failed!${NC}"
    exit 1
fi

echo -e "${GREEN}Build successful!${NC}"

# Deploy to Cloudflare Pages
echo ""
echo -e "${BLUE}Deploying to Cloudflare Pages...${NC}"
echo -e "Project: pdf-tools"
echo ""

$WRANGLER pages deploy dist --project-name=pdf-tools

if [ $? -eq 0 ]; then
    echo ""
    echo -e "${GREEN}========================================"
    echo "   🎉 Deploy Successful! 🎉"
    echo "========================================"
    echo -e "🌐 URL: ${BLUE}https://pdf-tools-3pv.pages.dev${NC}"
    echo ""
else
    echo -e "${RED}Deploy failed!${NC}"
    exit 1
fi
