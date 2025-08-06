#!/bin/bash

echo "📱 MFA Testing with Real Authenticator App"
echo "=========================================="
echo "This script will help you test MFA with Google Authenticator or similar apps"
echo ""

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Step 1: Setup MFA and get QR code
echo -e "${BLUE}Step 1: Setting up MFA...${NC}"
SETUP_RESPONSE=$(curl -s -X POST http://localhost:3000/api/v1/mfa/setup)

# Extract the QR code URL
QR_CODE_URL=$(echo $SETUP_RESPONSE | grep -o '"qrCode":"[^"]*"' | cut -d'"' -f4)
SECRET=$(echo $SETUP_RESPONSE | grep -o '"secret":"[^"]*"' | cut -d'"' -f4)

echo -e "${GREEN}✅ MFA Setup completed!${NC}"
echo ""
echo -e "${YELLOW}📱 QR Code URL:${NC}"
echo "$QR_CODE_URL"
echo ""
echo -e "${YELLOW}🔑 Secret Key:${NC}"
echo "$SECRET"
echo ""

# Step 2: Instructions for testing
echo -e "${BLUE}Step 2: Testing Instructions${NC}"
echo ""
echo -e "${YELLOW}Option A: Using QR Code${NC}"
echo "1. Copy the QR code URL above"
echo "2. Open it in your browser"
echo "3. Scan the QR code with your authenticator app"
echo ""
echo -e "${YELLOW}Option B: Manual Entry${NC}"
echo "1. Open your authenticator app (Google Authenticator, Authy, etc.)"
echo "2. Add a new account manually"
echo "3. Enter the secret key: $SECRET"
echo "4. Set the account name to: FastifyApp"
echo ""
echo -e "${YELLOW}Step 3: Verify with Generated Code${NC}"
echo "1. Your authenticator app will generate a 6-digit code"
echo "2. Run this command to verify (replace 123456 with your code):"
echo ""
echo -e "${GREEN}curl -X POST -H 'Content-Type: application/json' \\"
echo "  -d '{\"token\":\"YOUR_6_DIGIT_CODE\"}' \\"
echo "  http://localhost:3000/api/v1/mfa/verify${NC}"
echo ""
echo -e "${YELLOW}Step 4: Check MFA Status${NC}"
echo "Run this to check if MFA is enabled:"
echo -e "${GREEN}curl http://localhost:3000/api/v1/mfa/status${NC}"
echo ""
echo -e "${BLUE}🎯 Expected Results:${NC}"
echo "• If code is correct: {\"success\":true,\"message\":\"MFA token verified\"}"
echo "• If code is wrong: {\"success\":false,\"error\":\"Invalid MFA token\"}"
echo "• After successful verification, MFA should be enabled"
echo ""
echo -e "${GREEN}🚀 Ready to test! Follow the steps above.${NC}" 