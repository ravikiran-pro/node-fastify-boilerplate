import Fastify from "fastify";
import autoload from "@fastify/autoload";
import { join } from "path";
import { env } from "./config/env";
import { healthCheck } from "./middlewares";


// Import routes directly
import routes from "./api/v1";

const fastify = Fastify({
  logger: {
    level: env.LOG_LEVEL,
    transport: {
      target: "pino-pretty",
      options: {
        colorize: true,
      },
    },
  },
});

// Register plugins
fastify.register(autoload, {
    dir: join(__dirname, "plugins"),
  ignorePattern: /.*(test|spec).ts/,
  });

// Register API routes with proper prefix
fastify.register(routes, { prefix: "/api/v1" });

// Custom Google OAuth route with force re-authentication
fastify.get('/auth/google/fresh', async (request: any, reply: any) => {
  try {
    // Redirect to Google OAuth with prompt=consent to force re-authentication
    const googleAuthUrl = `https://accounts.google.com/o/oauth2/v2/auth?` +
      `client_id=${process.env.GOOGLE_CLIENT_ID}&` +
      `redirect_uri=${encodeURIComponent(`${process.env.OAUTH_CALLBACK_BASE_URL}/auth/google/callback`)}&` +
      `scope=${encodeURIComponent('profile email')}&` +
      `response_type=code&` +
      `prompt=consent&` +
      `access_type=offline`;
    
    reply.redirect(googleAuthUrl);
  } catch (error) {
    console.error('Google OAuth fresh auth error:', error);
    reply.status(500).send({ error: 'OAuth redirect failed' });
  }
});

// OAuth routes (must be at root level, not under /api/v1)
fastify.get('/auth/google/callback', async (request: any, reply: any) => {
  try {
    const { token } = await (fastify as any)['googleOAuth2'].getAccessTokenFromAuthorizationCodeFlow(request);
    
    // Extract user info from Google token
    const decoded = JSON.parse(Buffer.from(token.id_token.split('.')[1], 'base64').toString());
    const userInfo = {
      id: `google_${decoded.sub}`,
      email: decoded.email,
      name: decoded.name,
      provider: 'google'
    };
    
    // Check MFA status
    const mfaStatus = await fastify.mfaService.getMFAStatus(userInfo.id);
    
    // Encode user data for URL parameters
    const userData = encodeURIComponent(JSON.stringify({
      success: true,
      message: 'OAuth successful, MFA setup required',
      user: userInfo,
      mfaRequired: false,
      mfaStatus: mfaStatus,
      nextStep: 'mfa_setup'
    }));
    
    // Redirect to frontend with user data
    reply.redirect(`${env.FRONTEND_URL}/?data=${userData}`);
  } catch (error) {
    console.error('Google OAuth callback error:', error);
    const errorData = encodeURIComponent(JSON.stringify({
      success: false,
      error: 'OAuth callback failed'
    }));
    reply.redirect(`${env.FRONTEND_URL}/?data=${errorData}`);
  }
});

fastify.get('/auth/microsoft/callback', async (request: any, reply: any) => {
  try {
    const { token } = await (fastify as any)['microsoftOAuth2'].getAccessTokenFromAuthorizationCodeFlow(request);
    
    // Extract user info from Microsoft token
    const decoded = JSON.parse(Buffer.from(token.id_token.split('.')[1], 'base64').toString());
    const userInfo = {
      id: `microsoft_${decoded.sub}`,
      email: decoded.email,
      name: decoded.name,
      provider: 'microsoft'
    };
    
    // Check MFA status
    const mfaStatus = await fastify.mfaService.getMFAStatus(userInfo.id);
    
    // Encode user data for URL parameters
    const userData = encodeURIComponent(JSON.stringify({
      success: true,
      message: 'OAuth successful, MFA setup required',
      user: userInfo,
      mfaRequired: false,
      mfaStatus: mfaStatus,
      nextStep: 'mfa_setup'
    }));
    
    // Redirect to frontend with user data
    reply.redirect(`${env.FRONTEND_URL}/?data=${userData}`);
  } catch (error) {
    console.error('Microsoft OAuth callback error:', error);
    const errorData = encodeURIComponent(JSON.stringify({
      success: false,
      error: 'OAuth callback failed'
    }));
    reply.redirect(`${env.FRONTEND_URL}/?data=${errorData}`);
  }
});

// Health check endpoint
fastify.get("/health", healthCheck);

// Test MFA endpoints directly
fastify.post("/test/mfa/setup", async (request: any, reply: any) => {
  try {
    const { userId, userEmail } = request.body;
    const result = await fastify.mfaService.setupMFA(userId, userEmail || 'test@example.com');
    reply.send(result);
  } catch (error) {
    console.error('MFA setup error:', error);
    reply.status(500).send({ error: 'MFA setup failed' });
  }
});

fastify.post("/test/mfa/verify", async (request: any, reply: any) => {
  try {
    const { userId, token } = request.body;
    const result = await fastify.mfaService.verifyMFA(userId, token);
    reply.send(result);
  } catch (error) {
    console.error('MFA verification error:', error);
    reply.status(500).send({ error: 'MFA verification failed' });
  }
});

fastify.get("/test/mfa/status", async (request: any, reply: any) => {
  try {
    const { userId } = request.query;
    const result = await fastify.mfaService.getMFAStatus(userId || 'test_user');
    reply.send(result);
  } catch (error) {
    console.error('MFA status error:', error);
    reply.status(500).send({ error: 'MFA status failed' });
  }
});

// Root endpoint
fastify.get("/", async (request, reply) => {
  return { root: true };
});

// Start HTTP server
const start = async () => {
  try {
    await fastify.listen({ port: env.PORT, host: env.HOST });
    console.log(`🚀 HTTP server running on http://${env.HOST}:${env.PORT}`);
    console.log(`📚 Swagger documentation available at http://${env.HOST}:${env.PORT}/docs`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
