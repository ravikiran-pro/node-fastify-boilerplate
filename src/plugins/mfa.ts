import fp from 'fastify-plugin';
import { MFAService } from '../services/mfaService';

export default fp(async (fastify) => {
  // Register MFA service with Fastify
  fastify.decorate('mfaService', MFAService);
});

// Extend FastifyInstance interface
declare module 'fastify' {
  interface FastifyInstance {
    mfaService: typeof MFAService;
  }
} 