import { FastifyPluginAsync } from "fastify";
import { mfaController } from "../../../../controllers/mfaController";

const mfa: FastifyPluginAsync = async (fastify, opts): Promise<void> => {
  // POST /api/v1/mfa/setup
  fastify.post(
    "/setup",
    {
      schema: {
        description: "Setup MFA for user",
        tags: ["MFA"],
        response: {
          200: {
            type: "object",
            properties: {
              success: { type: "boolean" },
              data: {
                type: "object",
                properties: {
                  secret: { type: "string" },
                  qrCode: { type: "string" },
                  backupCodes: {
                    type: "array",
                    items: { type: "string" },
                  },
                  message: { type: "string" },
                },
              },
            },
          },
          500: {
            type: "object",
            properties: {
              success: { type: "boolean" },
              error: { type: "string" },
            },
          },
        },
      },
    },
    mfaController.setupMFA
  );

  // POST /api/v1/mfa/verify
  fastify.post(
    "/verify",
    {
      schema: {
        description: "Verify MFA token",
        tags: ["MFA"],
        body: {
          type: "object",
          required: ["token"],
          properties: {
            token: {
              type: "string",
              description: "TOTP token or backup code",
            },
          },
        },
        response: {
          200: {
            type: "object",
            properties: {
              success: { type: "boolean" },
              message: { type: "string" },
              isBackupCode: { type: "boolean" },
            },
          },
          400: {
            type: "object",
            properties: {
              success: { type: "boolean" },
              error: { type: "string" },
            },
          },
          500: {
            type: "object",
            properties: {
              success: { type: "boolean" },
              error: { type: "string" },
            },
          },
        },
      },
    },
    mfaController.verifyMFA
  );

  // POST /api/v1/mfa/disable
  fastify.post(
    "/disable",
    {
      schema: {
        description: "Disable MFA for user",
        tags: ["MFA"],
        response: {
          200: {
            type: "object",
            properties: {
              success: { type: "boolean" },
              message: { type: "string" },
            },
          },
          500: {
            type: "object",
            properties: {
              success: { type: "boolean" },
              error: { type: "string" },
            },
          },
        },
      },
    },
    mfaController.disableMFA
  );

  // POST /api/v1/mfa/backup-codes
  fastify.post(
    "/backup-codes",
    {
      schema: {
        description: "Regenerate backup codes",
        tags: ["MFA"],
        response: {
          200: {
            type: "object",
            properties: {
              success: { type: "boolean" },
              data: {
                type: "object",
                properties: {
                  backupCodes: {
                    type: "array",
                    items: { type: "string" },
                  },
                  message: { type: "string" },
                },
              },
            },
          },
          500: {
            type: "object",
            properties: {
              success: { type: "boolean" },
              error: { type: "string" },
            },
          },
        },
      },
    },
    mfaController.regenerateBackupCodes
  );

  // GET /api/v1/mfa/status
  fastify.get(
    "/status",
    {
      schema: {
        description: "Get MFA status for user",
        tags: ["MFA"],
        response: {
          200: {
            type: "object",
            properties: {
              success: { type: "boolean" },
              data: {
                type: "object",
                properties: {
                  mfaEnabled: { type: "boolean" },
                  mfaVerified: { type: "boolean" },
                  hasSecret: { type: "boolean" },
                  backupCodesCount: { type: "number" },
                },
              },
            },
          },
          500: {
            type: "object",
            properties: {
              success: { type: "boolean" },
              error: { type: "string" },
            },
          },
        },
      },
    },
    mfaController.getMFAStatus
  );

  // POST /api/v1/mfa/check-required
  fastify.post(
    "/check-required",
    {
      schema: {
        description: "Check if MFA is required for user",
        tags: ["MFA"],
        response: {
          200: {
            type: "object",
            properties: {
              success: { type: "boolean" },
              data: {
                type: "object",
                properties: {
                  mfaRequired: { type: "boolean" },
                  message: { type: "string" },
                },
              },
            },
          },
          500: {
            type: "object",
            properties: {
              success: { type: "boolean" },
              error: { type: "string" },
            },
          },
        },
      },
    },
    mfaController.checkMFARequired
  );
};

export default mfa;
