# 🔐 OAuth + MFA Integration Guide

## Overview

This guide explains how to integrate Multi-Factor Authentication (MFA) with your existing Google and Microsoft OAuth flow. After users authenticate with OAuth, they will be redirected to set up or verify MFA.

## 🔄 Complete Flow

### **1. User Authentication Flow**

```
User clicks "Login with Google/Microsoft"
    ↓
OAuth provider authenticates user
    ↓
OAuth callback receives user data
    ↓
Check if user has MFA enabled
    ↓
If MFA not enabled → Redirect to MFA setup
If MFA enabled → Redirect to MFA verification
    ↓
User completes MFA → Login successful
```

## 📋 API Endpoints

### **OAuth Callbacks (Enhanced)**

- `GET /auth/google/callback` - Google OAuth callback with MFA integration
- `GET /auth/microsoft/callback` - Microsoft OAuth callback with MFA integration

### **MFA Endpoints**

- `POST /api/v1/mfa/setup` - Setup MFA for user
- `POST /api/v1/mfa/verify` - Verify MFA token
- `POST /auth/mfa/verify-oauth` - Verify MFA for OAuth users
- `GET /api/v1/mfa/status` - Get MFA status
- `POST /api/v1/mfa/disable` - Disable MFA
- `POST /api/v1/mfa/backup-codes` - Regenerate backup codes

## 🔧 OAuth Callback Response Format

### **For New Users (MFA Not Enabled)**

```json
{
  "success": true,
  "message": "OAuth successful, MFA setup required",
  "user": {
    "id": "google_123456789",
    "email": "user@example.com",
    "name": "User Name",
    "provider": "google"
  },
  "mfaRequired": false,
  "mfaStatus": {
    "mfaEnabled": false,
    "mfaVerified": false,
    "hasSecret": false,
    "backupCodesCount": 0
  },
  "nextStep": "mfa_setup",
  "redirectUrl": "http://localhost:3000/mfa/setup?userId=google_123456789"
}
```

### **For Existing Users (MFA Enabled)**

```json
{
  "success": true,
  "message": "OAuth successful, MFA verification required",
  "user": {
    "id": "google_123456789",
    "email": "user@example.com",
    "name": "User Name",
    "provider": "google"
  },
  "mfaRequired": true,
  "mfaStatus": {
    "mfaEnabled": true,
    "mfaVerified": false,
    "hasSecret": true,
    "backupCodesCount": 10
  },
  "nextStep": "mfa_verification",
  "redirectUrl": "http://localhost:3000/mfa/verify?userId=google_123456789"
}
```

## 🎯 Frontend Integration

### **Step 1: Handle OAuth Callback**

```javascript
// After OAuth callback
const response = await fetch("/auth/google/callback?code=...");
const data = await response.json();

if (data.success) {
  // Check next step
  switch (data.nextStep) {
    case "mfa_setup":
      // Redirect to MFA setup page
      window.location.href = data.redirectUrl;
      break;

    case "mfa_verification":
      // Redirect to MFA verification page
      window.location.href = data.redirectUrl;
      break;

    case "login_completed":
      // User is fully authenticated
      window.location.href = data.redirectUrl;
      break;
  }
}
```

### **Step 2: MFA Setup Page**

```javascript
// Get user ID from URL params
const urlParams = new URLSearchParams(window.location.search);
const userId = urlParams.get("userId");

// Setup MFA
const setupResponse = await fetch("/api/v1/mfa/setup", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ userId, email: userEmail }),
});

const setupData = await setupResponse.json();

// Display QR code
document.getElementById("qr-code").src = setupData.data.qrCode;

// Display backup codes
const backupCodes = setupData.data.backupCodes;
// ... display backup codes to user
```

### **Step 3: MFA Verification Page**

```javascript
// Get user ID from URL params
const urlParams = new URLSearchParams(window.location.search);
const userId = urlParams.get("userId");

// Verify MFA token
const verifyResponse = await fetch("/auth/mfa/verify-oauth", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    userId,
    token: document.getElementById("mfa-token").value,
  }),
});

const verifyData = await verifyResponse.json();

if (verifyData.success) {
  // MFA verification successful
  window.location.href = verifyData.redirectUrl;
} else {
  // Show error message
  alert(verifyData.error);
}
```

## 🧪 Testing the Integration

### **Test Scripts Available:**

1. `./test-oauth-mfa-flow.sh` - Complete OAuth + MFA flow test
2. `./test-mfa.sh` - Basic MFA endpoint testing
3. `./test-mfa-complete.sh` - Comprehensive MFA testing
4. `./test-mfa-real-app.sh` - Real authenticator app testing

### **Manual Testing:**

```bash
# 1. Test OAuth callback simulation
curl -s "http://localhost:3000/api/v1/mfa/status?userId=google_123456789"

# 2. Setup MFA for OAuth user
curl -s -X POST "http://localhost:3000/api/v1/mfa/setup?userId=google_123456789" \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com"}'

# 3. Verify MFA with backup code
curl -s -X POST "http://localhost:3000/auth/mfa/verify-oauth" \
  -H "Content-Type: application/json" \
  -d '{"userId":"google_123456789","token":"BACKUP_CODE"}'
```

## 🔄 User Journey Examples

### **New User Journey:**

1. User clicks "Login with Google"
2. Google OAuth authenticates user
3. OAuth callback returns `nextStep: "mfa_setup"`
4. Frontend redirects to MFA setup page
5. User scans QR code with authenticator app
6. User verifies setup with 6-digit code
7. MFA is enabled and user is logged in

### **Existing User Journey:**

1. User clicks "Login with Google"
2. Google OAuth authenticates user
3. OAuth callback returns `nextStep: "mfa_verification"`
4. Frontend redirects to MFA verification page
5. User enters 6-digit code from authenticator app
6. MFA is verified and user is logged in

## 🛡️ Security Features

### **User ID Generation:**

- **Format**: `{provider}_{oauth_user_id}`
- **Examples**:
  - `google_123456789`
  - `microsoft_987654321`
- **Benefits**: Unique across providers, no conflicts

### **MFA Verification:**

- **TOTP Tokens**: 6-digit codes from authenticator apps
- **Backup Codes**: Single-use codes for account recovery
- **Clock Skew**: 60-second tolerance for time differences

### **Session Management:**

- **No JWT Issued**: Until MFA is verified
- **Secure Flow**: OAuth + MFA required for full access
- **User Tracking**: MFA status tracked per user

## 🚀 Production Considerations

### **Database Migration:**

When ready for production, migrate from in-memory to database:

1. **Set up PostgreSQL database**
2. **Run Prisma migrations**
3. **Update MFA service** to use database
4. **Configure environment variables**

### **Environment Variables:**

```env
# OAuth Configuration
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
MICROSOFT_CLIENT_ID=your-microsoft-client-id
MICROSOFT_CLIENT_SECRET=your-microsoft-client-secret
OAUTH_CALLBACK_BASE_URL=https://yourdomain.com

# MFA Configuration (optional)
MFA_ISSUER=YourAppName
MFA_WINDOW=2
MFA_BACKUP_CODES_COUNT=10
```

### **Frontend Routes:**

```
/mfa/setup?userId={userId}     - MFA setup page
/mfa/verify?userId={userId}    - MFA verification page
/dashboard                      - Main app (after MFA)
```

## 📱 Supported Authenticator Apps

- **Google Authenticator**
- **Microsoft Authenticator**
- **Authy**
- **1Password**
- **Bitwarden**
- **Any TOTP-compatible app**

## 🔧 Troubleshooting

### **Common Issues:**

1. **404 Errors**: Check route registration and server restart
2. **Invalid Tokens**: Verify clock synchronization
3. **User ID Issues**: Ensure consistent user ID format
4. **Redirect Issues**: Check `redirectUrl` configuration

### **Debug Mode:**

```bash
# Run with debug logging
LOG_LEVEL=debug npm run dev

# Check server logs for detailed information
```

## 📝 Summary

Your OAuth + MFA integration provides:

✅ **Seamless Flow**: OAuth → MFA → Login  
✅ **Security**: Two-factor authentication for all users  
✅ **Flexibility**: Works with Google and Microsoft OAuth  
✅ **User-Friendly**: QR codes and backup codes  
✅ **Production Ready**: Easy database migration path

**The integration is complete and ready for frontend implementation!** 🎉

---

**Next Steps:**

1. Implement frontend pages for MFA setup and verification
2. Test with real OAuth providers
3. Deploy to production with database
4. Monitor and maintain security
