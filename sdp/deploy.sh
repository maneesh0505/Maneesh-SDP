#!/bin/bash
# BlockVault Production Deployment Script
# Cloudflare Pages (Frontend) + Cloudflare Workers (Backend)
# Run this after setting up credentials

echo "================================"
echo "🚀 BlockVault Deployment Script"
echo "================================"
echo ""

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Step 1: Verify builds
echo -e "${YELLOW}Step 1: Verifying builds...${NC}"
cd sdp/frontend
npm run build
if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Frontend build failed${NC}"
    exit 1
fi
echo -e "${GREEN}✅ Frontend build OK${NC}"
cd ../backend
npm run build
if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Backend build failed${NC}"
    exit 1
fi
echo -e "${GREEN}✅ Backend build OK${NC}"
cd ../..

# Step 2: Git commit and push
echo ""
echo -e "${YELLOW}Step 2: Committing changes...${NC}"
git add -A
git commit -m "chore: production deployment - CORS fix, rate limiter, gitignore"
git push origin main
echo -e "${GREEN}✅ Code pushed to GitHub${NC}"

# Step 3: Smart contract deployment (manual)
echo ""
echo -e "${YELLOW}Step 3: Smart contract deployment (MANUAL)${NC}"
echo "Run these commands:"
echo ""
echo "cd sdp/contracts"
echo "npx hardhat ignition deploy ignition/modules/SecureFileTransfer.ts --network polygon"
echo ""
echo -e "${YELLOW}Save the contract address and add to .env files:${NC}"
echo "VITE_CONTRACT_ADDRESS=<paste contract address>"
echo ""

# Step 4: Cloudflare setup (guided)
echo ""
echo -e "${YELLOW}Step 4: Deploying to Cloudflare Pages (MANUAL)${NC}"
echo ""
echo "Frontend deployment:"
echo "1. Go to https://dash.cloudflare.com"
echo "2. Pages → Create application → Connect to GitHub"
echo "3. Select your BlockVault repository"
echo "4. Build settings:"
echo "   - Framework: Vite"
echo "   - Build command: npm install && npm run build"
echo "   - Build output directory: sdp/frontend/dist"
echo "   - Root directory: (leave empty or set to sdp)"
echo "5. Set environment variables:"
echo "   - VITE_API_URL=https://your-workers-domain.workers.dev/api"
echo "   - VITE_POLYGON_RPC_URL=https://polygon-mainnet.g.alchemy.com/v2/YOUR_KEY"
echo "   - VITE_CONTRACT_ADDRESS=0x<contract-address>"
echo "6. Deploy!"
echo ""

# Step 5: Backend Workers setup
echo -e "${YELLOW}Step 5: Deploying to Cloudflare Workers (AUTOMATED)${NC}"
echo ""
cd sdp/backend

# Check if wrangler is installed
if ! command -v wrangler &> /dev/null; then
    echo -e "${YELLOW}Installing Wrangler CLI...${NC}"
    npm install -g wrangler
fi

# Set secrets
echo -e "${YELLOW}Setting secrets in Cloudflare Workers...${NC}"
echo ""
echo "You'll be prompted to set these secrets:"
secrets=("MONGODB_URI" "JWT_SECRET" "JWT_REFRESH_SECRET" "GOOGLE_CLIENT_ID" "GOOGLE_CLIENT_SECRET" "GOOGLE_CALLBACK_URL" "PINATA_API_KEY" "PINATA_SECRET_API_KEY" "PINATA_JWT" "POLYGON_RPC_URL" "CONTRACT_ADDRESS" "PRIVATE_KEY" "CORS_ORIGIN" "SESSION_SECRET")

for secret in "${secrets[@]}"; do
    echo ""
    read -p "Enter $secret: " value
    if [ -n "$value" ]; then
        wrangler secret put $secret --env production
        echo -e "${GREEN}✅ $secret set${NC}"
    fi
done

# Deploy to Workers
echo ""
echo -e "${YELLOW}Deploying to Cloudflare Workers (production)...${NC}"
npm run wrangler:deploy:prod

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Backend deployed to Cloudflare Workers!${NC}"
else
    echo -e "${RED}❌ Workers deployment failed${NC}"
    exit 1
fi

cd ../..

echo ""
echo "================================"
echo -e "${GREEN}🎉 Deployment Complete!${NC}"
echo "================================"
echo ""
echo "Next steps:"
echo "1. Frontend: Check your Cloudflare Pages domain (auto-deployed from GitHub)"
echo "2. Backend: Run \`wrangler deployments list --env production\` to verify"
echo "3. Test: Access your frontend and login to verify end-to-end"
echo "4. Monitor: Check Cloudflare dashboard for errors/logs"
echo ""
