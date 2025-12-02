/**
 * ===================================
 * BATCH GENERATION ROUTES
 * ===================================
 */

import { Router } from 'express';
import {
  submitBatch,
  getBatchStatus,
  cancelBatch,
  listBatches,
} from '../controllers/batch.controller';
import { authenticateToken } from '../middleware/auth.middleware';
import { validateBody } from '../middleware/validation.middleware';
import { batchGenerationSchema } from '../schemas/prompt.schema';

const router = Router();

// All routes require authentication
router.use(authenticateToken);

/**
 * @swagger
 * /batch:
 *   post:
 *     summary: Submit a batch generation request
 *     tags: [Batch Generation]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/BatchGenerationRequest'
 *     responses:
 *       201:
 *         description: Batch submitted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/BatchStatus'
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 */
router.post('/', validateBody(batchGenerationSchema), submitBatch);

/**
 * @swagger
 * /batch:
 *   get:
 *     summary: List user's batch generation requests
 *     tags: [Batch Generation]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/limitParam'
 *       - $ref: '#/components/parameters/offsetParam'
 *     responses:
 *       200:
 *         description: List of batches
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/BatchStatus'
 *                 pagination:
 *                   type: object
 *       401:
 *         description: Unauthorized
 */
router.get('/', listBatches);

/**
 * @swagger
 * /batch/{batchId}:
 *   get:
 *     summary: Get batch status and results
 *     tags: [Batch Generation]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: batchId
 *         required: true
 *         schema:
 *           type: string
 *         description: Batch ID
 *     responses:
 *       200:
 *         description: Batch status and results
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/BatchStatus'
 *       404:
 *         description: Batch not found
 *       401:
 *         description: Unauthorized
 */
router.get('/:batchId', getBatchStatus);

/**
 * @swagger
 * /batch/{batchId}:
 *   delete:
 *     summary: Cancel a batch generation request
 *     tags: [Batch Generation]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: batchId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Batch cancelled successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *       404:
 *         description: Batch not found
 *       401:
 *         description: Unauthorized
 */
router.delete('/:batchId', cancelBatch);

export default router;
