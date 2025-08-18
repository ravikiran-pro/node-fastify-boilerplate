# Frontend Demo

A clean, modern frontend for testing OAuth + MFA authentication with the Fastify API.

## Quick Start

1. **Install dependencies**
   ```bash
   cd frontend
   npm install
   ```

2. **Start the server**
   ```bash
   npm start
   ```

3. **Open in browser**
   - Visit: `http://localhost:3001`
   - Ensure backend is running on `http://localhost:3000`

## Features

- **OAuth Authentication** - Google and Microsoft login
- **Multi-Factor Authentication** - TOTP-based MFA setup and verification
- **Backup Codes** - Secure account recovery
- **Responsive Design** - Works on all devices
- **Clean UI** - Modern, professional interface

## Testing Flow

1. **OAuth Login** - Click "Continue with Google" or "Continue with Microsoft"
2. **MFA Setup** - Scan QR code with authenticator app (first time only)
3. **MFA Verification** - Enter 6-digit code from your app
4. **Complete** - Authentication successful!

## Files

- `index.html` - Main authentication interface
- `mfa-setup.html` - Dedicated MFA setup page
- `server.js` - Simple Express server for static files

## Backend Integration

Connects to Fastify API endpoints:
- OAuth: `/auth/google`, `/auth/microsoft`
- MFA: `/api/v1/mfa/*`
- Users: `/api/v1/users/*` 