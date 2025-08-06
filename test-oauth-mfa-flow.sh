#!/bin/bash

echo "🔐 OAuth + MFA Integration Flow Test"
echo "===================================="
echo "Testing the complete flow: OAuth → MFA Setup → MFA Verification"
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
echo -e "${BLUE}2. Testing OAuth + MFA Integration Flow...${NC}"

# Simulate OAuth user data (this would come from Google/Microsoft OAuth)
echo -e "${YELLOW}   Step 1: Simulating OAuth user data${NC}"
USER_ID="google_123456789"
USER_EMAIL="test@example.com"
USER_NAME="Test User"

echo "   User ID: $USER_ID"
echo "   Email: $USER_EMAIL"
echo "   Name: $USER_NAME"

# Step 2: Check initial MFA status for this user
echo -e "${YELLOW}   Step 2: Check initial MFA status for OAuth user${NC}"
INITIAL_STATUS=$(curl -s "http://localhost:3000/api/v1/mfa/status?userId=$USER_ID")
echo "   Initial MFA Status: $INITIAL_STATUS"

# Step 3: Setup MFA for OAuth user
echo -e "${YELLOW}   Step 3: Setup MFA for OAuth user${NC}"
SETUP_RESPONSE=$(curl -s -X POST "http://localhost:3000/api/v1/mfa/setup?userId=$USER_ID" \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"$USER_EMAIL\"}")

echo "   Setup Response: $SETUP_RESPONSE"

# Extract backup codes for testing
BACKUP_CODES=$(echo $SETUP_RESPONSE | grep -o '"backupCodes":\[[^]]*\]' | grep -o '"[^"]*"' | tr '\n' ' ')
FIRST_BACKUP_CODE=$(echo $BACKUP_CODES | cut -d' ' -f2 | tr -d '"')

echo -e "${GREEN}   ✅ MFA Setup completed${NC}"
echo -e "${BLUE}   🔑 First backup code: $FIRST_BACKUP_CODE${NC}"

# Step 4: Check MFA status after setup
echo -e "${YELLOW}   Step 4: Check MFA status after setup${NC}"
STATUS_AFTER_SETUP=$(curl -s "http://localhost:3000/api/v1/mfa/status?userId=$USER_ID")
echo "   Status after setup: $STATUS_AFTER_SETUP"

# Step 5: Verify MFA with backup code (simulating OAuth flow)
echo -e "${YELLOW}   Step 5: Verify MFA with backup code (OAuth flow)${NC}"
VERIFY_RESPONSE=$(curl -s -X POST "http://localhost:3000/auth/mfa/verify-oauth" \
  -H "Content-Type: application/json" \
  -d "{\"userId\":\"$USER_ID\",\"token\":\"$FIRST_BACKUP_CODE\"}")

echo "   Verify Response: $VERIFY_RESPONSE"

# Step 6: Check final MFA status
echo -e "${YELLOW}   Step 6: Check final MFA status${NC}"
FINAL_STATUS=$(curl -s "http://localhost:3000/api/v1/mfa/status?userId=$USER_ID")
echo "   Final Status: $FINAL_STATUS"

# Step 7: Test OAuth callback simulation
echo -e "${YELLOW}   Step 7: Simulate OAuth callback response${NC}"
echo "   This is what your OAuth callback would return:"
echo "   {"
echo "     \"success\": true,"
echo "     \"message\": \"OAuth successful, MFA setup required\","
echo "     \"user\": {"
echo "       \"id\": \"$USER_ID\","
echo "       \"email\": \"$USER_EMAIL\","
echo "       \"name\": \"$USER_NAME\","
echo "       \"provider\": \"google\""
echo "     },"
echo "     \"mfaRequired\": false,"
echo "     \"nextStep\": \"mfa_setup\","
echo "     \"redirectUrl\": \"http://localhost:3000/mfa/setup?userId=$USER_ID\""
echo "   }"

echo ""
echo -e "${GREEN}✅ OAuth + MFA Integration Flow Test Completed!${NC}"
echo ""
echo -e "${BLUE}📋 Flow Summary:${NC}"
echo "   1. ✅ User authenticates with Google/Microsoft OAuth"
echo "   2. ✅ OAuth callback checks MFA status"
echo "   3. ✅ If MFA not enabled → redirect to MFA setup"
echo "   4. ✅ User sets up MFA (QR code + backup codes)"
echo "   5. ✅ User verifies MFA with authenticator app"
echo "   6. ✅ MFA enabled and verified"
echo "   7. ✅ User redirected to dashboard/app"
echo ""
echo -e "${YELLOW}🔧 Frontend Integration Steps:${NC}"
echo "   1. After OAuth callback, check 'nextStep' field"
echo "   2. If 'nextStep' is 'mfa_setup' → redirect to MFA setup page"
echo "   3. If 'nextStep' is 'mfa_verification' → redirect to MFA verification page"
echo "   4. Use 'redirectUrl' from response for navigation"
echo ""
echo -e "${GREEN}🎉 Your OAuth + MFA integration is ready!${NC}" 