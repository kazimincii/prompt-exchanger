/**
 * ===================================
 * WORKFLOW ROUTES
 * ===================================
 */

import { Router } from 'express';
import {
  createWorkflow,
  getWorkflow,
  getWorkflowByToken,
  listWorkflows,
  listPublicWorkflows,
  updateWorkflow,
  deleteWorkflow,
  cloneWorkflow,
  exportWorkflow,
  importWorkflow,
} from '../controllers/workflow.controller';
import { authenticateToken } from '../middleware/auth.middleware';

const router = Router();

/**
 * @swagger
 * /workflows/public:
 *   get:
 *     summary: List public workflows
 *     tags: [Workflows]
 *     parameters:
 *       - $ref: '#/components/parameters/limitParam'
 *       - $ref: '#/components/parameters/offsetParam'
 *       - in: query
 *         name: tags
 *         schema:
 *           type: string
 *         description: Comma-separated list of tags to filter by
 *     responses:
 *       200:
 *         description: List of public workflows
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
 *                     $ref: '#/components/schemas/Workflow'
 *                 pagination:
 *                   type: object
 */
router.get('/public', listPublicWorkflows);

/**
 * @swagger
 * /workflows/share/{token}:
 *   get:
 *     summary: Get workflow by share token
 *     tags: [Workflows]
 *     parameters:
 *       - in: path
 *         name: token
 *         required: true
 *         schema:
 *           type: string
 *         description: Share token
 *     responses:
 *       200:
 *         description: Workflow details
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/Workflow'
 *       404:
 *         description: Workflow not found
 */
router.get('/share/:token', getWorkflowByToken);

// Protected routes
router.use(authenticateToken);

/**
 * @swagger
 * /workflows:
 *   post:
 *     summary: Create a new workflow
 *     tags: [Workflows]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateWorkflowRequest'
 *     responses:
 *       201:
 *         description: Workflow created
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/Workflow'
 *       401:
 *         description: Unauthorized
 */
router.post('/', createWorkflow);

/**
 * @swagger
 * /workflows:
 *   get:
 *     summary: List user's workflows
 *     tags: [Workflows]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/limitParam'
 *       - $ref: '#/components/parameters/offsetParam'
 *       - $ref: '#/components/parameters/searchParam'
 *     responses:
 *       200:
 *         description: List of workflows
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
 *                     $ref: '#/components/schemas/Workflow'
 *                 pagination:
 *                   type: object
 *       401:
 *         description: Unauthorized
 */
router.get('/', listWorkflows);

/**
 * @swagger
 * /workflows/{workflowId}:
 *   get:
 *     summary: Get workflow by ID
 *     tags: [Workflows]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: workflowId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Workflow details
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/Workflow'
 *       404:
 *         description: Workflow not found
 *       401:
 *         description: Unauthorized
 */
router.get('/:workflowId', getWorkflow);

/**
 * @swagger
 * /workflows/{workflowId}:
 *   patch:
 *     summary: Update a workflow
 *     tags: [Workflows]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: workflowId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateWorkflowRequest'
 *     responses:
 *       200:
 *         description: Workflow updated
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/Workflow'
 *       404:
 *         description: Workflow not found
 *       401:
 *         description: Unauthorized
 */
router.patch('/:workflowId', updateWorkflow);

/**
 * @swagger
 * /workflows/{workflowId}:
 *   delete:
 *     summary: Delete a workflow
 *     tags: [Workflows]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: workflowId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Workflow deleted
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *       404:
 *         description: Workflow not found
 *       401:
 *         description: Unauthorized
 */
router.delete('/:workflowId', deleteWorkflow);

/**
 * @swagger
 * /workflows/{workflowId}/clone:
 *   post:
 *     summary: Clone a workflow
 *     tags: [Workflows]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: workflowId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       201:
 *         description: Workflow cloned
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/Workflow'
 *       404:
 *         description: Workflow not found
 *       401:
 *         description: Unauthorized
 */
router.post('/:workflowId/clone', cloneWorkflow);

/**
 * @swagger
 * /workflows/{workflowId}/export:
 *   get:
 *     summary: Export workflow as JSON
 *     tags: [Workflows]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: workflowId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Workflow JSON file
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *       404:
 *         description: Workflow not found
 *       401:
 *         description: Unauthorized
 */
router.get('/:workflowId/export', exportWorkflow);

/**
 * @swagger
 * /workflows/import:
 *   post:
 *     summary: Import a workflow from JSON
 *     tags: [Workflows]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - jsonData
 *             properties:
 *               jsonData:
 *                 type: object
 *                 description: Workflow JSON data
 *     responses:
 *       201:
 *         description: Workflow imported
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/Workflow'
 *       400:
 *         description: JSON data required
 *       401:
 *         description: Unauthorized
 */
router.post('/import', importWorkflow);

export default router;
