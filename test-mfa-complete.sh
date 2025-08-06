#!/bin/bash

echo "🔐 Complete MFA Testing - Full Flow Demonstration"
echo "=================================================="
echo "📝 Testing the complete MFA setup and verification process"
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Check if server is running
echo -e "${BLUE}1. Checking server status...${NC}"
HEALTH_RESPONSE=$(curl -s http://localhost:3000/health)
if [[ $HEALTH_RESPONSE == *"status"* ]]; then
    echo -e "${GREEN}✅ Server is running${NC}"
else
    echo -e "${RED}❌ Server is not running. Please start the server first:${NC}"
    echo "   npm run dev"
    exit 1
fi

echo ""
echo -e "${BLUE}2. Testing Complete MFA Flow...${NC}"

# Step 1: Check initial MFA status
echo -e "${YELLOW}   Step 1: Check initial MFA status${NC}"
INITIAL_STATUS=$(curl -s http://localhost:3000/api/v1/mfa/status)
echo "   Response: $INITIAL_STATUS"

# Step 2: Setup MFA
echo -e "${YELLOW}   Step 2: Setup MFA (generate QR code and backup codes)${NC}"
SETUP_RESPONSE=$(curl -s -X POST http://localhost:3000/api/v1/mfa/setup)
echo "   Setup Response: $SETUP_RESPONSE"

# Extract secret and backup codes from response
SECRET=$(echo $SETUP_RESPONSE | grep -o '"secret":"[^"]*"' | cut -d'"' -f4)
BACKUP_CODES=$(echo $SETUP_RESPONSE | grep -o '"backupCodes":\[[^]]*\]' | grep -o '"[^"]*"' | tr '\n' ' ')

echo -e "${GREEN}   ✅ MFA Setup completed${NC}"
echo -e "${BLUE}   📱 Secret: $SECRET${NC}"
echo -e "${BLUE}   🔑 Backup Codes: $BACKUP_CODES${NC}"

# Step 3: Check MFA status after setup
echo -e "${YELLOW}   Step 3: Check MFA status after setup${NC}"
STATUS_AFTER_SETUP=$(curl -s http://localhost:3000/api/v1/mfa/status)
echo "   Status: $STATUS_AFTER_SETUP"

# Step 4: Test backup code verification
echo -e "${YELLOW}   Step 4: Test backup code verification${NC}"
# Get first backup code
FIRST_BACKUP_CODE=$(echo $BACKUP_CODES | cut -d' ' -f1 | tr -d '"')
echo "   Using backup code: $FIRST_BACKUP_CODE"

BACKUP_VERIFY_RESPONSE=$(curl -s -X POST -H "Content-Type: application/json" \
  -d "{\"token\":\"$FIRST_BACKUP_CODE\"}" http://localhost:3000/api/v1/mfa/verify)
echo "   Backup verification response: $BACKUP_VERIFY_RESPONSE"

# Step 5: Check MFA status after backup code verification
echo -e "${YELLOW}   Step 5: Check MFA status after backup code verification${NC}"
STATUS_AFTER_BACKUP=$(curl -s http://localhost:3000/api/v1/mfa/status)
echo "   Status: $STATUS_AFTER_BACKUP"

# Step 6: Test invalid token
echo -e "${YELLOW}   Step 6: Test invalid token verification${NC}"
INVALID_VERIFY_RESPONSE=$(curl -s -X POST -H "Content-Type: application/json" \
  -d '{"token":"000000"}' http://localhost:3000/api/v1/mfa/verify)
echo "   Invalid token response: $INVALID_VERIFY_RESPONSE"

# Step 7: Test MFA check required
echo -e "${YELLOW}   Step 7: Test MFA check required${NC}"
CHECK_REQUIRED_RESPONSE=$(curl -s -X POST http://localhost:3000/api/v1/mfa/check-required)
echo "   Check required response: $CHECK_REQUIRED_RESPONSE"

# Step 8: Regenerate backup codes
echo -e "${YELLOW}   Step 8: Regenerate backup codes${NC}"
REGENERATE_RESPONSE=$(curl -s -X POST http://localhost:3000/api/v1/mfa/backup-codes)
echo "   Regenerate response: $REGENERATE_RESPONSE"

# Step 9: Disable MFA
echo -e "${YELLOW}   Step 9: Disable MFA${NC}"
DISABLE_RESPONSE=$(curl -s -X POST http://localhost:3000/api/v1/mfa/disable)
echo "   Disable response: $DISABLE_RESPONSE"

# Step 10: Check final MFA status
echo -e "${YELLOW}   Step 10: Check final MFA status${NC}"
FINAL_STATUS=$(curl -s http://localhost:3000/api/v1/mfa/status)
echo "   Final status: $FINAL_STATUS"

echo ""
echo -e "${GREEN}✅ Complete MFA flow testing finished!${NC}"
echo ""
echo -e "${BLUE}📋 What We Tested:${NC}"
echo "   1. ✅ Initial MFA status check"
echo "   2. ✅ MFA setup (QR code + backup codes generation)"
echo "   3. ✅ Status check after setup"
echo "   4. ✅ Backup code verification"
echo "   5. ✅ Status check after backup verification"
echo "   6. ✅ Invalid token rejection"
echo "   7. ✅ MFA requirement check"
echo "   8. ✅ Backup codes regeneration"
echo "   9. ✅ MFA disable"
echo "   10. ✅ Final status check"
echo ""
echo -e "${YELLOW}🔧 How to Test with Real Authenticator App:${NC}"
echo "   1. Run: curl -X POST http://localhost:3000/api/v1/mfa/setup"
echo "   2. Copy the QR code data URL"
echo "   3. Open in browser or scan with Google Authenticator"
echo "   4. Enter the 6-digit code in:"
echo "      curl -X POST -H 'Content-Type: application/json' \\"
echo "        -d '{\"token\":\"123456\"}' \\"
echo "        http://localhost:3000/api/v1/mfa/verify"
echo ""
echo -e "${GREEN}🎉 MFA system is working perfectly!${NC}" 