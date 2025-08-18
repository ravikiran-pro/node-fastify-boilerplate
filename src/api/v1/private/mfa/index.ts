import { FastifyPluginAsync } from "fastify";
import { mfaController } from "../../../../controllers/mfaController";

const mfa: FastifyPluginAsync = async (fastify, opts): Promise<void> => {
  // POST /api/v1/mfa/setup
  fastify.post("/setup", mfaController.setupMFA);

  // POST /api/v1/mfa/verify
  fastify.post("/verify", mfaController.verifyMFA);

  // POST /api/v1/mfa/disable
  fastify.post("/disable", mfaController.disableMFA);

  // POST /api/v1/mfa/backup-codes
  fastify.post("/backup-codes", mfaController.regenerateBackupCodes);

  // GET /api/v1/mfa/status
  fastify.get("/status", mfaController.getMFAStatus);

  // POST /api/v1/mfa/check-required
  fastify.post("/check-required", mfaController.checkMFARequired);
};

export default mfa;
