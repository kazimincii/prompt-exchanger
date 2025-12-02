import { Response } from 'express';
import { twoFactorService } from '../services/twoFactor.service';
import { prisma } from '../config/database';
import { AuthRequest } from '../middleware/auth.middleware';
import { logger } from '../utils/logger';
import bcrypt from 'bcrypt';

export class TwoFactorController {
  /**
   * Start 2FA Setup - Generate QR code and secret
   */
  async setup(req: AuthRequest, res: Response) {
    try {
      const userId = req.user?.userId;
      const email = req.user?.email;

      if (!userId || !email) {
        return res.status(401).json({ 
          success: false, 
          message: 'Unauthorized' 
        });
      }

      // Check if 2FA is already enabled
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { twoFactorEnabled: true },
      });

      if (user?.twoFactorEnabled) {
        return res.status(400).json({
          success: false,
          message: '2FA is already enabled. Disable it first to reconfigure.',
        });
      }

      // Generate secret and backup codes
      const { secret, otpauthUrl, backupCodes } = await twoFactorService.generateSecret(userId, email);

      // Generate QR Code
      const qrCode = await twoFactorService.generateQRCode(otpauthUrl!);

      res.json({
        success: true,
        data: {
          secret,
          qrCode,
          backupCodes,
        },
        message: '2FA setup initiated. Please scan the QR code and verify.',
      });
    } catch (error) {
      logger.error('2FA Setup Error:', error);
      res.status(500).json({ 
        success: false, 
        message: '2FA setup failed' 
      });
    }
  }

  /**
   * Verify and Enable 2FA
   */
  async verify(req: AuthRequest, res: Response) {
    try {
      const userId = req.user?.userId;
      const { token } = req.body;

      if (!userId) {
        return res.status(401).json({ 
          success: false, 
          message: 'Unauthorized' 
        });
      }

      if (!token) {
        return res.status(400).json({ 
          success: false, 
          message: 'Verification token is required' 
        });
      }

      // Enable 2FA (validates token internally)
      const isValid = await twoFactorService.enableTwoFactor(userId, token);

      if (!isValid) {
        return res.status(400).json({ 
          success: false, 
          message: 'Invalid verification code' 
        });
      }

      logger.info('2FA enabled for user', { userId });

      res.json({
        success: true,
        message: 'Two-factor authentication has been enabled successfully.',
      });
    } catch (error: any) {
      logger.error('2FA Verify Error:', error);
      res.status(500).json({ 
        success: false, 
        message: error.message || 'Verification failed' 
      });
    }
  }

  /**
   * Disable 2FA
   */
  async disable(req: AuthRequest, res: Response) {
    try {
      const userId = req.user?.userId;
      const { password } = req.body;

      if (!userId) {
        return res.status(401).json({ 
          success: false, 
          message: 'Unauthorized' 
        });
      }

      if (!password) {
        return res.status(400).json({ 
          success: false, 
          message: 'Password is required to disable 2FA' 
        });
      }

      // Verify password
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { passwordHash: true, twoFactorEnabled: true },
      });

      if (!user) {
        return res.status(404).json({ 
          success: false, 
          message: 'User not found' 
        });
      }

      if (!user.twoFactorEnabled) {
        return res.status(400).json({ 
          success: false, 
          message: '2FA is not enabled' 
        });
      }

      const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
      if (!isPasswordValid) {
        return res.status(401).json({ 
          success: false, 
          message: 'Invalid password' 
        });
      }

      // Disable 2FA
      await twoFactorService.disableTwoFactor(userId);

      logger.info('2FA disabled for user', { userId });

      res.json({ 
        success: true, 
        message: '2FA has been disabled' 
      });
    } catch (error) {
      logger.error('2FA Disable Error:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Failed to disable 2FA' 
      });
    }
  }

  /**
   * Validate 2FA during login
   */
  async validateLogin(req: AuthRequest, res: Response) {
    try {
      const { userId, token } = req.body;

      if (!userId || !token) {
        return res.status(400).json({ 
          success: false, 
          message: 'User ID and token are required' 
        });
      }

      const isValid = await twoFactorService.validateLogin(userId, token);

      if (!isValid) {
        return res.status(401).json({ 
          success: false, 
          message: 'Invalid verification code' 
        });
      }

      // Return success - the actual JWT generation should be handled by auth service
      res.json({ 
        success: true, 
        message: '2FA verification successful' 
      });
    } catch (error) {
      logger.error('2FA Login Validation Error:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Verification failed' 
      });
    }
  }

  /**
   * Get 2FA status
   */
  async getStatus(req: AuthRequest, res: Response) {
    try {
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({ 
          success: false, 
          message: 'Unauthorized' 
        });
      }

      const isEnabled = await twoFactorService.is2FAEnabled(userId);
      const backupCodesCount = isEnabled 
        ? await twoFactorService.getBackupCodesCount(userId) 
        : 0;

      res.json({
        success: true,
        data: {
          enabled: isEnabled,
          backupCodesRemaining: backupCodesCount,
        },
      });
    } catch (error) {
      logger.error('2FA Status Error:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Failed to get 2FA status' 
      });
    }
  }

  /**
   * Regenerate backup codes
   */
  async regenerateBackupCodes(req: AuthRequest, res: Response) {
    try {
      const userId = req.user?.userId;
      const { password } = req.body;

      if (!userId) {
        return res.status(401).json({ 
          success: false, 
          message: 'Unauthorized' 
        });
      }

      if (!password) {
        return res.status(400).json({ 
          success: false, 
          message: 'Password is required' 
        });
      }

      // Verify password
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { passwordHash: true, twoFactorEnabled: true },
      });

      if (!user?.twoFactorEnabled) {
        return res.status(400).json({ 
          success: false, 
          message: '2FA is not enabled' 
        });
      }

      const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
      if (!isPasswordValid) {
        return res.status(401).json({ 
          success: false, 
          message: 'Invalid password' 
        });
      }

      const backupCodes = await twoFactorService.regenerateBackupCodes(userId);

      res.json({
        success: true,
        data: { backupCodes },
        message: 'Backup codes have been regenerated. Save them securely.',
      });
    } catch (error) {
      logger.error('Regenerate Backup Codes Error:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Failed to regenerate backup codes' 
      });
    }
  }
}

export const twoFactorController = new TwoFactorController();
