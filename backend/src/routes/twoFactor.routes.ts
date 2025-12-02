import { Router } from 'express';
import { twoFactorController } from '../controllers/twoFactor.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

/**
 * @swagger
 * /2fa/validate:
 *   post:
 *     summary: Validate 2FA token during login
 *     tags: [Two-Factor Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/TwoFactorValidateRequest'
 *     responses:
 *       200:
 *         description: 2FA verification successful
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *       400:
 *         description: User ID and token are required
 *       401:
 *         description: Invalid verification code
 */
router.post('/validate', twoFactorController.validateLogin.bind(twoFactorController));

// Protected routes - require authentication
router.use(authenticate);

/**
 * @swagger
 * /2fa/status:
 *   get:
 *     summary: Get 2FA status for authenticated user
 *     tags: [Two-Factor Authentication]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: 2FA status
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/TwoFactorStatusResponse'
 *       401:
 *         description: Unauthorized
 */
router.get('/status', twoFactorController.getStatus.bind(twoFactorController));

/**
 * @swagger
 * /2fa/setup:
 *   post:
 *     summary: Start 2FA setup - Generate QR code and secret
 *     tags: [Two-Factor Authentication]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: 2FA setup initiated
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/TwoFactorSetupResponse'
 *       400:
 *         description: 2FA is already enabled
 *       401:
 *         description: Unauthorized
 */
router.post('/setup', twoFactorController.setup.bind(twoFactorController));

/**
 * @swagger
 * /2fa/verify:
 *   post:
 *     summary: Verify and enable 2FA
 *     tags: [Two-Factor Authentication]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/TwoFactorVerifyRequest'
 *     responses:
 *       200:
 *         description: 2FA enabled successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *       400:
 *         description: Invalid verification code or token required
 *       401:
 *         description: Unauthorized
 */
router.post('/verify', twoFactorController.verify.bind(twoFactorController));

/**
 * @swagger
 * /2fa/disable:
 *   post:
 *     summary: Disable 2FA
 *     tags: [Two-Factor Authentication]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/TwoFactorDisableRequest'
 *     responses:
 *       200:
 *         description: 2FA disabled successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *       400:
 *         description: Password required or 2FA not enabled
 *       401:
 *         description: Invalid password or unauthorized
 *       404:
 *         description: User not found
 */
router.post('/disable', twoFactorController.disable.bind(twoFactorController));

/**
 * @swagger
 * /2fa/backup-codes/regenerate:
 *   post:
 *     summary: Regenerate backup codes
 *     tags: [Two-Factor Authentication]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - password
 *             properties:
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Backup codes regenerated
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     backupCodes:
 *                       type: array
 *                       items:
 *                         type: string
 *                 message:
 *                   type: string
 *       400:
 *         description: Password required or 2FA not enabled
 *       401:
 *         description: Invalid password or unauthorized
 */
router.post('/backup-codes/regenerate', twoFactorController.regenerateBackupCodes.bind(twoFactorController));

export default router;
