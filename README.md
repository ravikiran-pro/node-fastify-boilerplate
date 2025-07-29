# Fastify TypeScript Boilerplate

A modern, production-ready Fastify + TypeScript boilerplate with gRPC support, Prisma ORM, comprehensive middleware, and utilities.

## 🚀 Features

- **Fastify 4.x** - Fast and low overhead web framework
- **TypeScript** - Full type safety and modern JavaScript features
- **gRPC Support** - High-performance RPC framework with Protocol Buffers
- **Prisma ORM** - Modern database toolkit with type-safe queries
- **Dynamic Route Loading** - Automatic discovery and registration of routes from directories
- **Swagger Documentation** - Interactive API documentation
- **Comprehensive Middleware** - Authentication, rate limiting, CORS, logging
- **Utility Functions** - Common utilities for development
- **Environment Configuration** - Centralized environment management
- **Health Checks** - Application health monitoring
- **Testing Setup** - Ready-to-use test configuration

## 📁 Project Structure

```
src/
├── api/v1/                    # API routes (versioned)
│   ├── public/               # Public endpoints (auto-loaded)
│   │   ├── users/           # User management
│   │   ├── products/        # Product management
│   │   └── example/         # Example routes
│   └── private/             # Private endpoints (auto-loaded)
│       ├── auth/            # Authentication
│       └── admin/           # Admin routes
├── controllers/              # Request handlers
├── services/                 # Business logic
├── middlewares/              # Custom middleware
├── plugins/                  # Fastify plugins
├── utils/                    # Utility functions
├── config/                   # Configuration
├── grpc/                     # gRPC server and client
│   └── proto/               # Protocol Buffer definitions
└── database/                 # Database configuration
    └── prisma.ts            # Prisma client
```

## 🛠️ Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd fastify-sequelize-typescript
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp env.example .env
   # Edit .env with your configuration
   ```

4. **Set up database**
   ```bash
   # Generate Prisma client
   npm run prisma:generate
   
   # Run migrations
   npm run prisma:migrate
   ```

5. **Start development server**
   ```bash
   npm run dev
   ```

## 🔧 Configuration

### Environment Variables

Create a `.env` file based on `env.example`:

```env
# Application
NODE_ENV=development
PORT=3000
HOST=localhost

# Database
DATABASE_URL="postgresql://username:password@localhost:5432/fastify_boilerplate?schema=public"

# JWT
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRES_IN=7d

# gRPC
GRPC_PORT=50051

# Logging
LOG_LEVEL=info

# CORS
CORS_ORIGIN=*

# Rate Limiting
RATE_LIMIT_MAX=100
RATE_LIMIT_WINDOW_MS=900000

# Swagger
SWAGGER_TITLE="Fastify TypeScript Boilerplate API"
SWAGGER_DESCRIPTION="A modern Fastify + TypeScript + gRPC ready boilerplate"
SWAGGER_VERSION="1.0.0"
```

## 📚 API Documentation

Once the server is running, visit:
- **Swagger UI**: http://localhost:3000/docs
- **Health Check**: http://localhost:3000/health

## 🔌 gRPC Support

The boilerplate includes gRPC server and client implementations:

### gRPC Server
- Runs on port 50051 (configurable)
- Mirrors REST API functionality
- Uses Protocol Buffers for efficient serialization

### gRPC Client
```typescript
import { GrpcClient } from './src/grpc/client';

const client = new GrpcClient('localhost:50051');

// Get all users
const users = await client.getUsers();

// Create user
const newUser = await client.createUser('John Doe', 'john@example.com');
```

## 🔄 Dynamic Route Loading

The boilerplate includes a powerful dynamic route loader that automatically discovers and registers routes from directories:

### How It Works

```typescript
// src/api/v1/index.ts
const routesLoader = (fastify: FastifyInstance, sourceDir: string) => {
  readdirSync(sourceDir, { withFileTypes: true })
    .filter((dirent: any) => dirent.isDirectory())
    .map((item: any) => item.name)
    .forEach(async (item: string) => {
      let route: any = await import(`${sourceDir}/${item}`);
      fastify.register(route.default, { prefix: `/api/v1/${item}` });
    });
};
```

### Adding New Routes

Simply create a new directory in `src/api/v1/public/` or `src/api/v1/private/` with an `index.ts` file:

```typescript
// src/api/v1/public/products/index.ts
import { FastifyPluginAsync } from "fastify";

const products: FastifyPluginAsync = async (fastify, opts): Promise<void> => {
  fastify.get("/", async (request, reply) => {
    return { success: true, data: [] };
  });
};

export default products;
```

The route will be automatically available at `/api/v1/products` after restarting the server.

### Benefits

- ✅ **No manual imports** - Routes are discovered automatically
- ✅ **Consistent structure** - All routes follow the same pattern
- ✅ **Easy maintenance** - Add/remove routes by creating/deleting directories
- ✅ **Scalable** - Works with any number of routes

## 🗄️ Database with Prisma

### Models
The boilerplate includes a User model:

```prisma
model User {
  id        String   @id @default(cuid())
  name      String
  email     String   @unique
  password  String?
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  @@map("users")
}
```

### Commands
```bash
# Generate Prisma client
npm run prisma:generate

# Run migrations
npm run prisma:migrate

# Open Prisma Studio
npm run prisma:studio

# Seed database
npm run prisma:seed
```

## 🛡️ Middleware

### Authentication
```typescript
import { authenticate } from './src/middlewares';

// Use in routes
fastify.get('/protected', { preHandler: authenticate }, handler);
```

### Rate Limiting
```typescript
import { rateLimit } from './src/middlewares';

// Use in routes
fastify.get('/api', { preHandler: rateLimit }, handler);
```

### CORS
```typescript
import { corsMiddleware } from './src/middlewares';

// Use in routes
fastify.get('/api', { preHandler: corsMiddleware }, handler);
```

## 🛠️ Utilities

The boilerplate includes comprehensive utilities:

```typescript
import { 
  snakeToCamel, 
  camelToSnake, 
  generateRandomString,
  hashPassword,
  isValidEmail,
  validatePassword,
  sanitizeInput,
  formatDate,
  deepClone,
  retry,
  debounce,
  throttle
} from './src/utils';
```

## 🧪 Testing

```bash
# Run tests
npm test

# Run tests with coverage
npm run test:coverage

# Watch mode
npm run test:watch
```

## 📦 Available Scripts

```bash
# Development
npm run dev              # Start development server
npm run build            # Build for production
npm run start            # Start production server

# Database
npm run prisma:generate  # Generate Prisma client
npm run prisma:migrate   # Run migrations
npm run prisma:studio    # Open Prisma Studio
npm run db:setup         # Setup database

# Testing
npm test                 # Run tests
npm run test:watch       # Watch mode
npm run test:coverage    # Coverage report

# gRPC
npm run grpc:test        # Test gRPC client
```

## 🚀 Deployment

1. **Build the application**
   ```bash
   npm run build
   ```

2. **Set production environment variables**
   ```bash
   NODE_ENV=production
   DATABASE_URL=your_production_database_url
   JWT_SECRET=your_production_jwt_secret
   ```

3. **Start the server**
   ```bash
   npm start
   ```

## 📝 API Examples

### REST API

```bash
# Get all users
curl http://localhost:3000/api/v1/users

# Create user
curl -X POST http://localhost:3000/api/v1/users \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","email":"john@example.com"}'

# Get products
curl http://localhost:3000/api/v1/products

# Get admin dashboard
curl http://localhost:3000/api/v1/admin

# Login
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

### gRPC API

```typescript
import { GrpcClient } from './src/grpc/client';

const client = new GrpcClient();

// Get all users
const response = await client.getUsers();
console.log(response.data);

// Create user
const newUser = await client.createUser('Jane Doe', 'jane@example.com');
console.log(newUser.data);
```

## 🔧 Troubleshooting

### Common Issues

1. **"Plugin must be a function or a promise" Error**
   - Ensure all files in `src/plugins/` and `src/api/` export valid Fastify plugins
   - Check for empty or non-plugin files in autoloaded directories

2. **gRPC Proto File Not Found**
   - The build process automatically copies proto files to `dist/`
   - If issues persist, manually copy: `cp src/grpc/proto/user.proto dist/grpc/proto/user.proto`

3. **Routes Not Found**
   - Ensure route directories exist in `src/api/v1/public/` or `src/api/v1/private/`
   - Check that route files export valid Fastify plugins as default exports
   - Restart the server after adding new routes (dynamic loading requires restart)

4. **Development Server Issues**
   - Clear `dist/` folder: `rm -rf dist`
   - Rebuild: `npm run build:ts`
   - Restart: `npm run dev`

### Development Workflow

1. **Start development**: `npm run dev`
2. **Build for production**: `npm run build:ts`
3. **Run tests**: `npm test`
4. **Database operations**: `npm run prisma:migrate`

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📄 License

This project is licensed under the ISC License.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Review the examples in the codebase

---

## ✅ **BOILERPLATE STATUS: PRODUCTION READY**

This boilerplate is now **fully functional** with:
- ✅ Working HTTP server with all API endpoints
- ✅ gRPC server and client
- ✅ Prisma database integration
- ✅ Comprehensive middleware and utilities
- ✅ Swagger documentation
- ✅ Health monitoring
- ✅ Development and production builds
- ✅ Testing setup

**Ready for development and production deployment!** 🚀

## 🔑 Google & Microsoft OAuth2 Authentication

This boilerplate supports Google and Microsoft OAuth2 login out of the box.

### 1. Environment Variables
Add these to your `.env`:

```
GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-google-client-secret

MICROSOFT_CLIENT_ID=your-microsoft-client-id
MICROSOFT_CLIENT_SECRET=your-microsoft-client-secret

OAUTH_CALLBACK_BASE_URL=http://localhost:3000
```

### 2. Provider Setup

#### Google
- Go to [Google Cloud Console](https://console.cloud.google.com/apis/credentials)
- Create or edit an OAuth 2.0 Client ID
- Add this as an authorized redirect URI:
  - `http://localhost:3000/auth/google/callback`

#### Microsoft
- Go to [Azure Portal - App registrations](https://portal.azure.com/#blade/Microsoft_AAD_RegisteredApps/ApplicationsListBlade)
- Register a new app or edit your app
- Add this as a redirect URI:
  - `http://localhost:3000/auth/microsoft/callback`

### 3. Testing the OAuth2 Flows

- Start your server:
  ```bash
  npm run dev
  ```
- Open in your browser:
  - [http://localhost:3000/auth/google](http://localhost:3000/auth/google)
  - [http://localhost:3000/auth/microsoft](http://localhost:3000/auth/microsoft)
- You will be redirected to the provider, then back to your app, and see a JSON response with the token.

#### ⚡️ For Public URLs (Cloudflare Tunnel, ngrok, etc.)
- Set `OAUTH_CALLBACK_BASE_URL` to your public URL (e.g., `https://your-tunnel-url`)
- Update the provider redirect URIs to use the public URL (e.g., `https://your-tunnel-url/auth/google/callback`)

### 4. Troubleshooting
- If you get a redirect URI mismatch, double-check the full URL in both your provider’s console and your `.env`.
- If you see a 404, make sure your server is running and the tunnel is active.
