import { FastifyRequest, FastifyReply } from "fastify";
import { MFAService } from "../services/mfaService";
import { logger } from "../utils";

export const mfaController = {
  // POST /api/v1/mfa/setup
  async setupMFA(request: FastifyRequest, reply: FastifyReply) {
    try {
      // Get user ID from query params (for OAuth flow) or body
      const userId =
        (request.query as any)?.userId ||
        (request.body as any)?.userId ||
        "temp-user-id";
      const userEmail = (request.body as any)?.email || "user@example.com";

      const result = await MFAService.setupMFA(userId, userEmail);

      return reply.send({
        success: true,
        data: {
          secret: result.secret,
          qrCode: result.qrCode,
          backupCodes: result.backupCodes,
          message:
            "Scan the QR code with your authenticator app and verify with a token",
        },
      });
    } catch (error) {
      logger.error("MFA setup controller error:", error);
      return reply.status(500).send({
        success: false,
        error: "Failed to setup MFA",
      });
    }
  },

  // POST /api/v1/mfa/verify
  async verifyMFA(
    request: FastifyRequest<{ Body: { token: string; userId?: string } }>,
    reply: FastifyReply
  ) {
    try {
      const { token, userId } = request.body;

      if (!token) {
        return reply.status(400).send({
          success: false,
          error: "Token is required",
        });
      }

      // Get user ID from body or query params
      const actualUserId =
        userId || (request.query as any)?.userId || "temp-user-id";

      const result = await MFAService.verifyMFA(actualUserId, token);

      if (result.success) {
        return reply.send({
          success: true,
          message: result.message,
          isBackupCode: result.isBackupCode,
        });
      } else {
        return reply.status(400).send({
          success: false,
          error: result.message,
        });
      }
    } catch (error) {
      logger.error("MFA verification controller error:", error);
      return reply.status(500).send({
        success: false,
        error: "MFA verification failed",
      });
    }
  },

  // POST /api/v1/mfa/disable
  async disableMFA(request: FastifyRequest, reply: FastifyReply) {
    try {
      // Get user ID from query params or body
      const userId =
        (request.query as any)?.userId ||
        (request.body as any)?.userId ||
        "temp-user-id";

      const success = await MFAService.disableMFA(userId);

      if (success) {
        return reply.send({
          success: true,
          message: "MFA disabled successfully",
        });
      } else {
        return reply.status(500).send({
          success: false,
          error: "Failed to disable MFA",
        });
      }
    } catch (error) {
      logger.error("MFA disable controller error:", error);
      return reply.status(500).send({
        success: false,
        error: "Failed to disable MFA",
      });
    }
  },

  // POST /api/v1/mfa/backup-codes
  async regenerateBackupCodes(request: FastifyRequest, reply: FastifyReply) {
    try {
      // Get user ID from query params or body
      const userId =
        (request.query as any)?.userId ||
        (request.body as any)?.userId ||
        "temp-user-id";

      const backupCodes = await MFAService.regenerateBackupCodes(userId);

      return reply.send({
        success: true,
        data: {
          backupCodes,
          message: "Backup codes regenerated successfully",
        },
      });
    } catch (error) {
      logger.error("Backup codes regeneration controller error:", error);
      return reply.status(500).send({
        success: false,
        error: "Failed to regenerate backup codes",
      });
    }
  },

  // GET /api/v1/mfa/status
  async getMFAStatus(request: FastifyRequest, reply: FastifyReply) {
    try {
      // Get user ID from query params
      const userId = (request.query as any)?.userId || "temp-user-id";

      const status = await MFAService.getMFAStatus(userId);

      return reply.send({
        success: true,
        data: status,
      });
    } catch (error) {
      logger.error("MFA status controller error:", error);
      return reply.status(500).send({
        success: false,
        error: "Failed to get MFA status",
      });
    }
  },

  // POST /api/v1/mfa/check-required
  async checkMFARequired(request: FastifyRequest, reply: FastifyReply) {
    try {
      // Get user ID from query params or body
      const userId =
        (request.query as any)?.userId ||
        (request.body as any)?.userId ||
        "temp-user-id";

      const isEnabled = await MFAService.isMFAEnabled(userId);

      return reply.send({
        success: true,
        data: {
          mfaRequired: isEnabled,
          message: isEnabled
            ? "MFA verification required"
            : "MFA not enabled for this user",
        },
      });
    } catch (error) {
      logger.error("MFA required check controller error:", error);
      return reply.status(500).send({
        success: false,
        error: "Failed to check MFA requirement",
      });
    }
  },
};
