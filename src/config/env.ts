import { config } from "dotenv";

config();

export const env = {
  // Application
  NODE_ENV: process.env.NODE_ENV || "development",
  PORT: parseInt(process.env.PORT || "3000", 10),
  HOST: process.env.HOST || "localhost",

  // Database
  DATABASE_URL: process.env.DATABASE_URL || "postgresql://username:password@localhost:5432/fastify_boilerplate?schema=public",

  // JWT
  JWT_SECRET: process.env.JWT_SECRET || "your-super-secret-jwt-key-here",
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "7d",

  // Logging
  LOG_LEVEL: process.env.LOG_LEVEL || "info",

  // CORS
  CORS_ORIGIN: process.env.CORS_ORIGIN || "*",

  // Rate Limiting
  RATE_LIMIT_MAX: parseInt(process.env.RATE_LIMIT_MAX || "100", 10),
  RATE_LIMIT_WINDOW_MS: parseInt(process.env.RATE_LIMIT_WINDOW_MS || "900000", 10),

  // Swagger
  SWAGGER_TITLE: process.env.SWAGGER_TITLE || "Fastify TypeScript Boilerplate API",
  SWAGGER_DESCRIPTION: process.env.SWAGGER_DESCRIPTION || "A modern Fastify + TypeScript API with OAuth authentication and MFA support",
  SWAGGER_VERSION: process.env.SWAGGER_VERSION || "1.0.0",

  // OAuth2
  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID || '',
  GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET || '',
  MICROSOFT_CLIENT_ID: process.env.MICROSOFT_CLIENT_ID || '',
  MICROSOFT_CLIENT_SECRET: process.env.MICROSOFT_CLIENT_SECRET || '',
  OAUTH_CALLBACK_BASE_URL: process.env.OAUTH_CALLBACK_BASE_URL || 'http://localhost:3000',

  // Frontend Configuration
  FRONTEND_URL: process.env.FRONTEND_URL || 'http://localhost:3001',
  FRONTEND_PORT: parseInt(process.env.FRONTEND_PORT || '3001', 10),

  // Backend Configuration
  BACKEND_URL: process.env.BACKEND_URL || 'http://localhost:3000',
  BACKEND_PORT: parseInt(process.env.BACKEND_PORT || '3000', 10),
};
