import * as speakeasy from "speakeasy";
import * as QRCode from "qrcode";
import { logger } from "../utils";

// In-memory storage for development/testing (replace with database in production)
interface MFAUserData {
  mfaEnabled: boolean;
  mfaSecret: string | null;
  mfaBackupCodes: string[];
  mfaVerified: boolean;
}

// Simple in-memory store (replace with database in production)
const mfaStore = new Map<string, MFAUserData>();

export interface MFASetupResult {
  secret: string;
  qrCode: string;
  backupCodes: string[];
}

export interface MFAVerificationResult {
  success: boolean;
  message: string;
  isBackupCode?: boolean;
}

export class MFAService {
  /**
   * Generate MFA setup for a user
   */
  static async setupMFA(
    userId: string,
    userEmail: string
  ): Promise<MFASetupResult> {
    try {
      // Generate TOTP secret
      const secret = speakeasy.generateSecret({
        name: `FastifyApp:${userEmail}`,
        issuer: "FastifyApp",
        length: 32,
      });

      // Generate QR code
      const qrCode = await QRCode.toDataURL(secret.otpauth_url!);

      // Generate backup codes
      const backupCodes = this.generateBackupCodes();

      // Store in memory (replace with database in production)
      mfaStore.set(userId, {
        mfaSecret: secret.base32!,
        mfaBackupCodes: backupCodes,
        mfaEnabled: false, // Will be enabled after verification
        mfaVerified: false,
      });

      logger.info(`MFA setup initiated for user: ${userId}`);

      return {
        secret: secret.base32!,
        qrCode,
        backupCodes,
      };
    } catch (error) {
      logger.error("MFA setup error:", error);
      throw new Error("Failed to setup MFA");
    }
  }

  /**
   * Verify MFA token
   */
  static async verifyMFA(
    userId: string,
    token: string
  ): Promise<MFAVerificationResult> {
    try {
      const userData = mfaStore.get(userId);

      if (!userData || !userData.mfaSecret) {
        return { success: false, message: "MFA not configured" };
      }

      // Check if it's a backup code
      if (userData.mfaBackupCodes.includes(token)) {
        // Remove used backup code
        const updatedBackupCodes = userData.mfaBackupCodes.filter(
          (code) => code !== token
        );
        mfaStore.set(userId, {
          ...userData,
          mfaBackupCodes: updatedBackupCodes,
        });

        logger.info(`Backup code used for user: ${userId}`);
        return {
          success: true,
          message: "Backup code verified",
          isBackupCode: true,
        };
      }

      // Verify TOTP token
      const verified = speakeasy.totp.verify({
        secret: userData.mfaSecret,
        encoding: "base32",
        token,
        window: 2, // Allow 2 time steps (60 seconds) for clock skew
      });

      if (verified) {
        // Enable MFA if not already enabled
        if (!userData.mfaEnabled) {
          mfaStore.set(userId, {
            ...userData,
            mfaEnabled: true,
            mfaVerified: true,
          });
        }

        logger.info(`MFA token verified for user: ${userId}`);
        return { success: true, message: "MFA token verified" };
      }

      return { success: false, message: "Invalid MFA token" };
    } catch (error) {
      logger.error("MFA verification error:", error);
      return { success: false, message: "MFA verification failed" };
    }
  }

  /**
   * Disable MFA for a user
   */
  static async disableMFA(userId: string): Promise<boolean> {
    try {
      mfaStore.set(userId, {
        mfaEnabled: false,
        mfaSecret: null,
        mfaBackupCodes: [],
        mfaVerified: false,
      });

      logger.info(`MFA disabled for user: ${userId}`);
      return true;
    } catch (error) {
      logger.error("MFA disable error:", error);
      return false;
    }
  }

  /**
   * Generate new backup codes
   */
  static async regenerateBackupCodes(userId: string): Promise<string[]> {
    try {
      const backupCodes = this.generateBackupCodes();
      const userData = mfaStore.get(userId);

      if (userData) {
        mfaStore.set(userId, {
          ...userData,
          mfaBackupCodes: backupCodes,
        });
      }

      logger.info(`Backup codes regenerated for user: ${userId}`);
      return backupCodes;
    } catch (error) {
      logger.error("Backup codes regeneration error:", error);
      throw new Error("Failed to regenerate backup codes");
    }
  }

  /**
   * Check if user has MFA enabled
   */
  static async isMFAEnabled(userId: string): Promise<boolean> {
    try {
      const userData = mfaStore.get(userId);
      return userData?.mfaEnabled || false;
    } catch (error) {
      logger.error("MFA status check error:", error);
      return false;
    }
  }

  /**
   * Get user's MFA status and setup info
   */
  static async getMFAStatus(userId: string): Promise<{
    mfaEnabled: boolean;
    mfaVerified: boolean;
    hasSecret: boolean;
    backupCodesCount: number;
  }> {
    try {
      const userData = mfaStore.get(userId);

      if (!userData) {
        // Return default status for new users
        return {
          mfaEnabled: false,
          mfaVerified: false,
          hasSecret: false,
          backupCodesCount: 0,
        };
      }

      return {
        mfaEnabled: userData.mfaEnabled,
        mfaVerified: userData.mfaVerified,
        hasSecret: !!userData.mfaSecret,
        backupCodesCount: userData.mfaBackupCodes.length,
      };
    } catch (error) {
      logger.error("MFA status retrieval error:", error);
      throw new Error("Failed to get MFA status");
    }
  }

  /**
   * Generate backup codes
   */
  private static generateBackupCodes(): string[] {
    const codes: string[] = [];
    for (let i = 0; i < 10; i++) {
      codes.push(
        speakeasy
          .generateSecret({ length: 10 })
          .base32!.substring(0, 8)
          .toUpperCase()
      );
    }
    return codes;
  }

  /**
   * Development helper: Get all MFA data (for testing)
   */
  static getMFAStore(): Map<string, MFAUserData> {
    return mfaStore;
  }

  /**
   * Development helper: Clear MFA data (for testing)
   */
  static clearMFAStore(): void {
    mfaStore.clear();
  }
}
