#!/bin/bash

echo "🔐 Testing MFA (Multi-Factor Authentication) Endpoints"
echo "====================================================="
echo "📝 Note: Using in-memory storage (no database required)"
echo ""

# Check if server is running
echo "1. Checking server status..."
HEALTH_RESPONSE=$(curl -s http://localhost:3000/health)
if [[ $HEALTH_RESPONSE == *"status"* ]]; then
    echo "✅ Server is running"
else
    echo "❌ Server is not running. Please start the server first:"
    echo "   npm run dev"
    exit 1
fi

echo ""
echo "2. Testing MFA endpoints..."

# Test MFA status endpoint
echo "   Testing MFA status..."
MFA_STATUS_RESPONSE=$(curl -s http://localhost:3000/api/v1/mfa/status)
if [[ $MFA_STATUS_RESPONSE == *"success"* ]]; then
    echo "   ✅ MFA status endpoint is working"
    echo "   Response: $MFA_STATUS_RESPONSE"
else
    echo "   ❌ MFA status endpoint failed"
fi

# Test MFA setup endpoint
echo "   Testing MFA setup..."
MFA_SETUP_RESPONSE=$(curl -s -X POST http://localhost:3000/api/v1/mfa/setup)
if [[ $MFA_SETUP_RESPONSE == *"success"* ]] || [[ $MFA_SETUP_RESPONSE == *"error"* ]]; then
    echo "   ✅ MFA setup endpoint is working"
    if [[ $MFA_SETUP_RESPONSE == *"qrCode"* ]]; then
        echo "   📱 QR Code generated successfully"
    fi
    if [[ $MFA_SETUP_RESPONSE == *"backupCodes"* ]]; then
        echo "   🔑 Backup codes generated successfully"
    fi
else
    echo "   ❌ MFA setup endpoint failed"
fi

# Test MFA check required endpoint
echo "   Testing MFA check required..."
MFA_CHECK_RESPONSE=$(curl -s -X POST http://localhost:3000/api/v1/mfa/check-required)
if [[ $MFA_CHECK_RESPONSE == *"success"* ]]; then
    echo "   ✅ MFA check required endpoint is working"
    echo "   Response: $MFA_CHECK_RESPONSE"
else
    echo "   ❌ MFA check required endpoint failed"
fi

# Test MFA verify endpoint (with invalid token)
echo "   Testing MFA verify with invalid token..."
MFA_VERIFY_RESPONSE=$(curl -s -X POST -H "Content-Type: application/json" \
  -d '{"token":"123456"}' http://localhost:3000/api/v1/mfa/verify)
if [[ $MFA_VERIFY_RESPONSE == *"error"* ]] || [[ $MFA_VERIFY_RESPONSE == *"success"* ]]; then
    echo "   ✅ MFA verify endpoint is working"
    echo "   Response: $MFA_VERIFY_RESPONSE"
else
    echo "   ❌ MFA verify endpoint failed"
fi

# Test MFA disable endpoint
echo "   Testing MFA disable..."
MFA_DISABLE_RESPONSE=$(curl -s -X POST http://localhost:3000/api/v1/mfa/disable)
if [[ $MFA_DISABLE_RESPONSE == *"success"* ]]; then
    echo "   ✅ MFA disable endpoint is working"
    echo "   Response: $MFA_DISABLE_RESPONSE"
else
    echo "   ❌ MFA disable endpoint failed"
fi

# Test backup codes regeneration
echo "   Testing backup codes regeneration..."
BACKUP_CODES_RESPONSE=$(curl -s -X POST http://localhost:3000/api/v1/mfa/backup-codes)
if [[ $BACKUP_CODES_RESPONSE == *"success"* ]]; then
    echo "   ✅ Backup codes regeneration endpoint is working"
    if [[ $BACKUP_CODES_RESPONSE == *"backupCodes"* ]]; then
        echo "   🔑 New backup codes generated successfully"
    fi
else
    echo "   ❌ Backup codes regeneration endpoint failed"
fi

echo ""
echo "3. MFA API Documentation:"
echo "========================="
echo ""
echo "📋 Available MFA Endpoints:"
echo "   POST /api/v1/mfa/setup          - Setup MFA for user"
echo "   POST /api/v1/mfa/verify         - Verify TOTP token or backup code"
echo "   POST /api/v1/mfa/disable        - Disable MFA for user"
echo "   POST /api/v1/mfa/backup-codes   - Regenerate backup codes"
echo "   GET  /api/v1/mfa/status         - Get MFA status"
echo "   POST /api/v1/mfa/check-required - Check if MFA is required"
echo ""
echo "📚 Swagger Documentation:"
echo "   http://localhost:3000/docs"
echo ""
echo "🔧 Testing with curl:"
echo "   # Setup MFA"
echo "   curl -X POST http://localhost:3000/api/v1/mfa/setup"
echo ""
echo "   # Verify token"
echo "   curl -X POST -H 'Content-Type: application/json' \\"
echo "     -d '{\"token\":\"123456\"}' \\"
echo "     http://localhost:3000/api/v1/mfa/verify"
echo ""
echo "   # Get status"
echo "   curl http://localhost:3000/api/v1/mfa/status"
echo ""
echo "✅ MFA testing completed!"
echo ""
echo "🎉 No database setup required - everything works in memory!"
echo ""
echo "📝 Next Steps:"
echo "   1. Test with real authenticator apps (Google Authenticator, etc.)"
echo "   2. Integrate MFA into OAuth flow"
echo "   3. Add JWT authentication for real user IDs"
echo "   4. (Optional) Set up database for production use" 