# Fastify OAuth MFA API

A modern, production-ready Fastify + TypeScript API with OAuth authentication and Multi-Factor Authentication (MFA) support.

## Features

- **Fastify 4.x** - Fast and low overhead web framework
- **TypeScript** - Full type safety and modern JavaScript features
- **OAuth Authentication** - Google and Microsoft OAuth2 support
- **Multi-Factor Authentication** - TOTP-based MFA with QR codes
- **Prisma ORM** - Modern database toolkit with type-safe queries
- **Swagger Documentation** - Interactive API documentation
- **Auto-reload Development** - Hot reload with nodemon
- **Environment Configuration** - Flexible configuration for all environments
- **Frontend Demo** - Ready-to-use frontend with OAuth + MFA flow

## Quick Start

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Set up environment variables**
   ```bash
   cp env.example .env
   # Edit .env with your configuration
   ```

3. **Set up database**
   ```bash
   npm run prisma:generate
   npm run prisma:migrate
   ```

4. **Start development server (with auto-reload)**
   ```bash
   npm run dev
   ```

5. **Start frontend demo (optional)**
   ```bash
   npm run dev:frontend
   ```

## Environment Variables

The application uses environment variables for configuration. Copy `env.example` to `.env` and update the values:

### Development Configuration
```bash
# Copy the example file
cp env.example .env

# Update with your values
nano .env
```

### Production Configuration
```bash
# Copy the production example
cp env.production.example .env

# Update with your production values
nano .env
```

### Key Configuration Variables

```env
# Application
NODE_ENV=development
PORT=3000
HOST=localhost

# Database
DATABASE_URL="postgresql://username:password@localhost:5432/fastify_api?schema=public"

# JWT
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRES_IN=7d

# Frontend Configuration
FRONTEND_URL=http://localhost:3001
FRONTEND_PORT=3001

# Backend Configuration
BACKEND_URL=http://localhost:3000
BACKEND_PORT=3000

# OAuth
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
MICROSOFT_CLIENT_ID=your-microsoft-client-id
MICROSOFT_CLIENT_SECRET=your-microsoft-client-secret
OAUTH_CALLBACK_BASE_URL=http://localhost:3000

# Logging
LOG_LEVEL=info
```

### Production Environment Variables

For production, update these key variables:
- `NODE_ENV=production`
- `HOST=0.0.0.0`
- `FRONTEND_URL=https://your-frontend-domain.com`
- `BACKEND_URL=https://your-backend-domain.com`
- `OAUTH_CALLBACK_BASE_URL=https://your-backend-domain.com`
- `CORS_ORIGIN=https://your-frontend-domain.com`

## API Documentation

Once the server is running, visit:
- **Swagger UI**: http://localhost:3000/docs
- **Health Check**: http://localhost:3000/health

## OAuth Endpoints

- **Google OAuth**: http://localhost:3000/auth/google
- **Microsoft OAuth**: http://localhost:3000/auth/microsoft

## Available Scripts

```bash
# Development
npm run dev              # Start development server with auto-reload
npm run dev:frontend     # Start frontend demo server
npm run build            # Build for production
npm run start            # Start production server

# Database
npm run prisma:generate  # Generate Prisma client
npm run prisma:migrate   # Run migrations
npm run prisma:studio    # Open Prisma Studio

# Testing
npm test                 # Run tests
```

## Project Structure

```
src/
├── api/v1/              # API routes (versioned)
│   ├── public/         # Public endpoints
│   └── private/        # Private endpoints (auth, mfa)
├── controllers/         # Request handlers
├── services/           # Business logic (MFA, User)
├── middlewares/        # Custom middleware
├── plugins/            # Fastify plugins (OAuth, CORS, etc.)
├── config/             # Environment configuration
└── database/           # Database configuration

frontend/               # Demo frontend application
├── index.html         # Main OAuth + MFA demo
├── mfa-setup.html     # MFA setup page
└── server.js          # Frontend development server
```

## License

ISC License
