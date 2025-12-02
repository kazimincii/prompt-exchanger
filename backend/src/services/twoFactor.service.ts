import speakeasy from 'speakeasy';
import QRCode from 'qrcode';
import { prisma } from '../config/database';
import { logger } from '../utils/logger';
import bcrypt from 'bcrypt';

export class TwoFactorService {
  /**
   * Generate backup codes for 2FA recovery
   */
  generateBackupCodes(): string[] {
    return Array.from({ length: 10 }, () =>
      Math.random().toString(36).substring(2, 10).toUpperCase()
    );
  }

  /**
   * Hash backup codes for secure storage
   */
  async hashBackupCodes(codes: string[]): Promise<string[]> {
    return Promise.all(codes.map(code => bcrypt.hash(code, 10)));
  }

  /**
   * Generate 2FA secret for user
   */
  async generateSecret(userId: string, email: string) {
    const secret = speakeasy.generateSecret({
      length: 20,
      name: `FluxAI Pro (${email})`,
      issuer: 'FluxAI Pro'
    });

    // Generate backup codes
    const backupCodes = this.generateBackupCodes();
    const hashedBackupCodes = await this.hashBackupCodes(backupCodes);

    // Store in TwoFactorAuth table (upsert to handle re-setup)
    await prisma.twoFactorAuth.upsert({
      where: { userId },
      create: {
        userId,
        secret: secret.base32,
        backupCodes: hashedBackupCodes,
      },
      update: {
        secret: secret.base32,
        backupCodes: hashedBackupCodes,
      },
    });

    logger.info('2FA secret generated', { userId });

    return {
      secret: secret.base32,
      otpauthUrl: secret.otpauth_url,
      backupCodes, // Return plain codes to show user once
    };
  }

  /**
   * Generate QR Code from OTP Auth URL
   */
  async generateQRCode(otpauthUrl: string): Promise<string> {
    try {
      return await QRCode.toDataURL(otpauthUrl);
    } catch (error) {
      logger.error('QR Code generation failed', { error });
      throw new Error('QR Code oluşturulamadı');
    }
  }

  /**
   * Verify TOTP token
   */
  verifyToken(secret: string, token: string): boolean {
    return speakeasy.totp.verify({
      secret: secret,
      encoding: 'base32',
      token: token,
      window: 2 // Time drift tolerance (±60s)
    });
  }

  /**
   * Verify backup code
   */
  async verifyBackupCode(userId: string, code: string): Promise<boolean> {
    const twoFactorAuth = await prisma.twoFactorAuth.findUnique({
      where: { userId },
    });

    if (!twoFactorAuth) return false;

    // Check each backup code
    for (let i = 0; i < twoFactorAuth.backupCodes.length; i++) {
      const isMatch = await bcrypt.compare(code, twoFactorAuth.backupCodes[i]);
      if (isMatch) {
        // Remove used backup code
        const updatedCodes = [...twoFactorAuth.backupCodes];
        updatedCodes.splice(i, 1);
        
        await prisma.twoFactorAuth.update({
          where: { userId },
          data: { backupCodes: updatedCodes },
        });

        logger.info('Backup code used', { userId });
        return true;
      }
    }

    return false;
  }

  /**
   * Enable 2FA for user
   */
  async enableTwoFactor(userId: string, token: string): Promise<boolean> {
    const twoFactorAuth = await prisma.twoFactorAuth.findUnique({
      where: { userId },
    });

    if (!twoFactorAuth) {
      throw new Error('2FA setup not initiated');
    }

    // Verify the token
    const isValid = this.verifyToken(twoFactorAuth.secret, token);
    if (!isValid) {
      return false;
    }

    // Enable 2FA on user
    await prisma.user.update({
      where: { id: userId },
      data: { twoFactorEnabled: true },
    });

    logger.info('2FA enabled', { userId });
    return true;
  }

  /**
   * Disable 2FA for user
   */
  async disableTwoFactor(userId: string): Promise<void> {
    // Delete TwoFactorAuth record
    await prisma.twoFactorAuth.delete({
      where: { userId },
    }).catch(() => {
      // Ignore if not exists
    });

    // Disable on user
    await prisma.user.update({
      where: { id: userId },
      data: { twoFactorEnabled: false },
    });

    logger.info('2FA disabled', { userId });
  }

  /**
   * Validate 2FA during login
   */
  async validateLogin(userId: string, token: string): Promise<boolean> {
    const twoFactorAuth = await prisma.twoFactorAuth.findUnique({
      where: { userId },
    });

    if (!twoFactorAuth) {
      logger.warn('2FA validation attempted but no 2FA setup', { userId });
      return false;
    }

    // Try TOTP first
    if (this.verifyToken(twoFactorAuth.secret, token)) {
      return true;
    }

    // Try backup code
    return this.verifyBackupCode(userId, token);
  }

  /**
   * Check if user has 2FA enabled
   */
  async is2FAEnabled(userId: string): Promise<boolean> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { twoFactorEnabled: true },
    });

    return user?.twoFactorEnabled ?? false;
  }

  /**
   * Get remaining backup codes count
   */
  async getBackupCodesCount(userId: string): Promise<number> {
    const twoFactorAuth = await prisma.twoFactorAuth.findUnique({
      where: { userId },
      select: { backupCodes: true },
    });

    return twoFactorAuth?.backupCodes.length ?? 0;
  }

  /**
   * Regenerate backup codes
   */
  async regenerateBackupCodes(userId: string): Promise<string[]> {
    const backupCodes = this.generateBackupCodes();
    const hashedBackupCodes = await this.hashBackupCodes(backupCodes);

    await prisma.twoFactorAuth.update({
      where: { userId },
      data: { backupCodes: hashedBackupCodes },
    });

    logger.info('Backup codes regenerated', { userId });
    return backupCodes;
  }
}

export const twoFactorService = new TwoFactorService();
