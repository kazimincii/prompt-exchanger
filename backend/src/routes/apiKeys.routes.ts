import { Router } from 'express';
import { apiKeysController } from '../controllers/apiKeys.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// All routes require authentication
router.use(authenticate);

/**
 * @swagger
 * /keys:
 *   post:
 *     summary: Create a new API key
 *     tags: [API Keys]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateApiKeyRequest'
 *     responses:
 *       201:
 *         description: API key created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiKeyCreatedResponse'
 *       400:
 *         description: Validation error or limit reached
 *       401:
 *         description: Unauthorized
 */
router.post('/', apiKeysController.createApiKey.bind(apiKeysController));

/**
 * @swagger
 * /keys:
 *   get:
 *     summary: List all API keys for the authenticated user
 *     tags: [API Keys]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of API keys
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/ApiKey'
 *                 total:
 *                   type: integer
 *       401:
 *         description: Unauthorized
 */
router.get('/', apiKeysController.listApiKeys.bind(apiKeysController));

/**
 * @swagger
 * /keys/{id}:
 *   get:
 *     summary: Get API key details by ID
 *     tags: [API Keys]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: API key ID
 *     responses:
 *       200:
 *         description: API key details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiKey'
 *       404:
 *         description: API key not found
 *       401:
 *         description: Unauthorized
 */
router.get('/:id', apiKeysController.getApiKeyById.bind(apiKeysController));

/**
 * @swagger
 * /keys/{id}:
 *   patch:
 *     summary: Update an API key
 *     tags: [API Keys]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               permissions:
 *                 type: object
 *               expiresInDays:
 *                 type: integer
 *     responses:
 *       200:
 *         description: API key updated
 *       404:
 *         description: API key not found
 *       401:
 *         description: Unauthorized
 */
router.patch('/:id', apiKeysController.updateApiKey.bind(apiKeysController));

/**
 * @swagger
 * /keys/{id}:
 *   delete:
 *     summary: Revoke (delete) an API key
 *     tags: [API Keys]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: API key revoked
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *       404:
 *         description: API key not found
 *       401:
 *         description: Unauthorized
 */
router.delete('/:id', apiKeysController.revokeApiKey.bind(apiKeysController));

/**
 * @swagger
 * /keys/{id}/rotate:
 *   post:
 *     summary: Rotate an API key (revoke old, create new with same settings)
 *     tags: [API Keys]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: New API key created
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiKeyCreatedResponse'
 *       404:
 *         description: API key not found
 *       401:
 *         description: Unauthorized
 */
router.post('/:id/rotate', apiKeysController.rotateApiKey.bind(apiKeysController));

/**
 * @swagger
 * /keys/{id}/stats:
 *   get:
 *     summary: Get usage statistics for an API key
 *     tags: [API Keys]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: API key statistics
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/ApiKeyStats'
 *       404:
 *         description: API key not found
 *       401:
 *         description: Unauthorized
 */
router.get('/:id/stats', apiKeysController.getApiKeyStats.bind(apiKeysController));

export default router;
