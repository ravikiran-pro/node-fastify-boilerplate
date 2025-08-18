import fp from 'fastify-plugin';
import fastifyOauth2 from '@fastify/oauth2';
import { env } from '../config/env';

export default fp(async (fastify) => {
  try {
    // Google OAuth2
    await fastify.register(fastifyOauth2, {
      name: 'googleOAuth2',
      scope: ['profile', 'email'],
      credentials: {
        client: {
          id: env.GOOGLE_CLIENT_ID,
          secret: env.GOOGLE_CLIENT_SECRET,
        },
        auth: {
          ...fastifyOauth2.GOOGLE_CONFIGURATION,
          // Force re-authentication by adding prompt=consent
          authorizePath: '/o/oauth2/auth?prompt=consent'
        },
      },
      startRedirectPath: '/auth/google',
      callbackUri: `${env.OAUTH_CALLBACK_BASE_URL}/auth/google/callback`,
    });

    // Microsoft OAuth2
    await fastify.register(fastifyOauth2, {
      name: 'microsoftOAuth2',
      scope: ['openid', 'profile', 'email', 'User.Read'],
      credentials: {
        client: {
          id: env.MICROSOFT_CLIENT_ID,
          secret: env.MICROSOFT_CLIENT_SECRET,
        },
        auth: {
          authorizeHost: 'https://login.microsoftonline.com',
          authorizePath: '/common/oauth2/v2.0/authorize',
          tokenHost: 'https://login.microsoftonline.com',
          tokenPath: '/common/oauth2/v2.0/token',
        },
      },
      startRedirectPath: '/auth/microsoft',
      callbackUri: `${env.OAUTH_CALLBACK_BASE_URL}/auth/microsoft/callback`,
    });
  } catch (error) {
    console.error('Error registering OAuth plugins:', error);
    throw error;
  }
}); 