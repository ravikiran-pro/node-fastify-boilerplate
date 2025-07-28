import { FastifyRequest, FastifyReply } from "fastify";
import { logger } from "../utils";

// Authentication middleware
export const authenticate = async (request: FastifyRequest, reply: FastifyReply) => {
  try {
    const token = request.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return reply.status(401).send({
        success: false,
        error: "Authentication token required"
      });
    }

    // TODO: Implement JWT verification
    // For now, just check if token exists
    if (token === 'mock-jwt-token') {
      // Add user info to request
      (request as any).user = {
        id: '1',
        email: 'test@example.com',
        name: 'Test User'
      };
      return;
    }

    return reply.status(401).send({
      success: false,
      error: "Invalid authentication token"
    });
  } catch (error) {
    logger.error("Authentication error:", error);
    return reply.status(500).send({
      success: false,
      error: "Authentication failed"
    });
  }
};

// Rate limiting middleware
export const rateLimit = async (request: FastifyRequest, reply: FastifyReply) => {
  const clientIP = request.ip;
  const now = Date.now();
  
  // Simple in-memory rate limiting (in production, use Redis)
  if (!(request as any).rateLimitStore) {
    (request as any).rateLimitStore = new Map();
  }
  
  const store = (request as any).rateLimitStore;
  const windowMs = 15 * 60 * 1000; // 15 minutes
  const maxRequests = 100; // max 100 requests per window
  
  const clientData = store.get(clientIP) || { count: 0, resetTime: now + windowMs };
  
  if (now > clientData.resetTime) {
    clientData.count = 1;
    clientData.resetTime = now + windowMs;
  } else {
    clientData.count++;
  }
  
  store.set(clientIP, clientData);
  
  if (clientData.count > maxRequests) {
    return reply.status(429).send({
      success: false,
      error: "Too many requests, please try again later"
    });
  }
  
  // Add rate limit headers
  reply.header('X-RateLimit-Limit', maxRequests);
  reply.header('X-RateLimit-Remaining', Math.max(0, maxRequests - clientData.count));
  reply.header('X-RateLimit-Reset', clientData.resetTime);
};

// Request logging middleware
export const requestLogger = async (request: FastifyRequest, reply: FastifyReply) => {
  const startTime = Date.now();
  
  // Use fastify's built-in logging instead of addHook
  request.log.info(`${request.method} ${request.url} - ${reply.statusCode} - ${Date.now() - startTime}ms`);
};

// CORS middleware
export const corsMiddleware = async (request: FastifyRequest, reply: FastifyReply) => {
  reply.header('Access-Control-Allow-Origin', '*');
  reply.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  reply.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  
  if (request.method === 'OPTIONS') {
    reply.send();
  }
};

// Error handling middleware
export const errorHandler = async (error: any, request: FastifyRequest, reply: FastifyReply) => {
  logger.error('Error occurred:', error);
  
  // Handle validation errors
  if (error.validation) {
    return reply.status(400).send({
      success: false,
      error: 'Validation failed',
      details: error.validation
    });
  }
  
  // Handle not found errors
  if (error.statusCode === 404) {
    return reply.status(404).send({
      success: false,
      error: 'Route not found'
    });
  }
  
  // Default error response
  return reply.status(500).send({
    success: false,
    error: 'Internal server error'
  });
};

// Health check middleware
export const healthCheck = async (request: FastifyRequest, reply: FastifyReply) => {
  return reply.send({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage()
  });
};
