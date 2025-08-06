# 🔐 MFA (Multi-Factor Authentication) Implementation Guide

## Overview

This guide covers the implementation of TOTP-based Multi-Factor Authentication (MFA) for your Fastify + OAuth application. The MFA system works with authenticator apps like Google Authenticator, Microsoft Authenticator, Authy, and others.

**🎉 No Database Required!** This implementation uses in-memory storage for development and testing.

## 🚀 Quick Start

### 1. Test MFA Endpoints (No Setup Required!)

```bash
# Make test script executable
chmod +x test-mfa.sh

# Run MFA tests
./test-mfa.sh
```

### 2. Start the Server

```bash
# Build and start the server
npm run dev
```

## 📋 MFA Endpoints

### Setup MFA

```http
POST /api/v1/mfa/setup
```

**Response:**

```json
{
  "success": true,
  "data": {
    "secret": "JBSWY3DPEHPK3PXP",
    "qrCode": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA...",
    "backupCodes": ["ABC12345", "DEF67890", ...],
    "message": "Scan the QR code with your authenticator app and verify with a token"
  }
}
```

### Verify MFA Token

```http
POST /api/v1/mfa/verify
Content-Type: application/json

{
  "token": "123456"
}
```

**Response:**

```json
{
  "success": true,
  "message": "MFA token verified",
  "isBackupCode": false
}
```

### Get MFA Status

```http
GET /api/v1/mfa/status
```

**Response:**

```json
{
  "success": true,
  "data": {
    "mfaEnabled": true,
    "mfaVerified": true,
    "hasSecret": true,
    "backupCodesCount": 10
  }
}
```

### Check if MFA is Required

```http
POST /api/v1/mfa/check-required
```

**Response:**

```json
{
  "success": true,
  "data": {
    "mfaRequired": true,
    "message": "MFA verification required"
  }
}
```

### Disable MFA

```http
POST /api/v1/mfa/disable
```

**Response:**

```json
{
  "success": true,
  "message": "MFA disabled successfully"
}
```

### Regenerate Backup Codes

```http
POST /api/v1/mfa/backup-codes
```

**Response:**

```json
{
  "success": true,
  "data": {
    "backupCodes": ["NEW12345", "NEW67890", ...],
    "message": "Backup codes regenerated successfully"
  }
}
```

## 🔄 Integration with OAuth Flow

### Current OAuth Flow (Without MFA)

1. User clicks "Login with Google/Microsoft"
2. User authenticates with provider
3. Provider redirects to your callback
4. Your app creates/updates user record
5. Your app issues session/JWT
6. User is logged in

### Enhanced OAuth Flow (With MFA)

1. User clicks "Login with Google/Microsoft"
2. User authenticates with provider
3. Provider redirects to your callback
4. Your app creates/updates user record
5. **Check if MFA is enabled for user**
6. **If MFA enabled:**
   - Do NOT issue session/JWT yet
   - Return "MFA required" response
   - Frontend prompts for TOTP code
   - User enters code from authenticator app
   - Verify code with `/api/v1/mfa/verify`
   - If valid, issue session/JWT
7. **If MFA not enabled:**
   - Issue session/JWT immediately
8. User is logged in

## 🛠️ Implementation Details

### Storage Strategy

- **Development/Testing**: In-memory storage (Map)
- **Production**: Database storage (Prisma/PostgreSQL)

### MFA Service Features

- **TOTP Secret Generation**: Creates secure secrets for authenticator apps
- **QR Code Generation**: Creates QR codes for easy setup
- **Token Verification**: Validates TOTP tokens with clock skew tolerance
- **Backup Codes**: Generates and manages backup codes for account recovery
- **MFA Status Management**: Enables/disables MFA and tracks verification status

### Security Features

- **Clock Skew Tolerance**: Allows 2 time steps (60 seconds) for clock differences
- **Backup Code Management**: Single-use backup codes that are removed after use
- **Secure Secret Storage**: TOTP secrets stored in memory/database
- **Verification Tracking**: Tracks whether MFA has been verified

## 📱 Authenticator App Setup

### Supported Apps

- Google Authenticator
- Microsoft Authenticator
- Authy
- 1Password
- Bitwarden
- Any TOTP-compatible app

### Setup Process

1. User calls `/api/v1/mfa/setup`
2. App returns QR code and backup codes
3. User scans QR code with authenticator app
4. App generates 6-digit codes every 30 seconds
5. User verifies setup by entering a code
6. MFA is enabled for the account

## 🔧 Configuration

### Environment Variables (Optional)

Add these to your `.env` file for customization:

```env
# MFA Configuration (optional - defaults are secure)
MFA_ISSUER=FastifyApp
MFA_WINDOW=2
MFA_BACKUP_CODES_COUNT=10
```

### Customization Options

- **Issuer Name**: Change the issuer name in QR codes
- **Clock Skew**: Adjust tolerance for time differences
- **Backup Codes**: Change number of backup codes generated
- **Secret Length**: Modify TOTP secret length

## 🧪 Testing

### Quick Test

```bash
# Test all MFA endpoints
./test-mfa.sh
```

### Manual Testing

```bash
# Test with curl
curl -X POST http://localhost:3000/api/v1/mfa/setup
curl -X POST -H 'Content-Type: application/json' \
  -d '{"token":"123456"}' \
  http://localhost:3000/api/v1/mfa/verify
```

### Real Authenticator App Testing

1. Call `/api/v1/mfa/setup` to get QR code
2. Scan QR code with Google Authenticator
3. Enter the 6-digit code in `/api/v1/mfa/verify`
4. Verify MFA is enabled

## 🚨 Security Considerations

### Best Practices

1. **Secure Storage**: TOTP secrets are stored securely (memory/database)
2. **Rate Limiting**: Implement rate limiting on MFA endpoints
3. **Session Management**: Use secure session tokens
4. **Backup Codes**: Store backup codes securely and limit usage
5. **Logging**: Log MFA events for security monitoring

### Recommendations

- Implement rate limiting on MFA verification attempts
- Add monitoring for failed MFA attempts
- Consider implementing MFA recovery options
- Regular security audits of MFA implementation

## 🔄 Next Steps

### Immediate Tasks

1. **Test with Real Apps**: Use Google Authenticator to test the flow
2. **JWT Integration**: Implement JWT authentication to get real user IDs
3. **OAuth Integration**: Modify OAuth callbacks to check MFA status
4. **Frontend Integration**: Create MFA setup and verification UI

### Production Migration

1. **Database Setup**: Set up PostgreSQL database
2. **Run Migrations**: Apply Prisma schema changes
3. **Update Service**: Replace in-memory storage with database calls
4. **Environment Config**: Set up production environment variables

### Future Enhancements

1. **MFA Recovery**: Email/SMS recovery options
2. **Advanced Security**: Hardware security keys (WebAuthn)
3. **Admin Controls**: Admin panel for MFA management
4. **Analytics**: MFA usage and security analytics

## 📚 Resources

- [TOTP RFC 6238](https://tools.ietf.org/html/rfc6238)
- [Google Authenticator](https://github.com/google/google-authenticator)
- [Speakeasy Documentation](https://github.com/speakeasyjs/speakeasy)
- [QR Code Generation](https://github.com/soldair/node-qrcode)

## 🆘 Troubleshooting

### Common Issues

1. **Clock Skew**: If tokens are rejected, check system time
2. **QR Code Issues**: Ensure QR code is properly generated
3. **Backup Code Problems**: Verify backup codes are stored correctly
4. **Memory Storage**: Data is lost on server restart (development only)

### Debug Mode

```bash
# Run with debug logging
LOG_LEVEL=debug npm run dev

# Check MFA status
curl http://localhost:3000/api/v1/mfa/status
```

### Development Helpers

```typescript
// Get all MFA data (for testing)
MFAService.getMFAStore();

// Clear MFA data (for testing)
MFAService.clearMFAStore();
```

---

**🎉 Congratulations!** Your MFA implementation is ready for testing and integration with your OAuth system. No database setup required!
