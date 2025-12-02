import { Router } from 'express';
import { collectionsController } from '../controllers/collections.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

/**
 * @swagger
 * /collections/public:
 *   get:
 *     summary: Get public collections (discover)
 *     tags: [Collections]
 *     parameters:
 *       - $ref: '#/components/parameters/limitParam'
 *       - $ref: '#/components/parameters/offsetParam'
 *     responses:
 *       200:
 *         description: List of public collections
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PaginatedResponse'
 */
router.get('/public', collectionsController.getPublicCollections.bind(collectionsController));

// All other routes require authentication
router.use(authenticate);

/**
 * @swagger
 * /collections:
 *   post:
 *     summary: Create a new collection
 *     tags: [Collections]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateCollectionRequest'
 *     responses:
 *       201:
 *         description: Collection created
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Collection'
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 */
router.post('/', collectionsController.createCollection.bind(collectionsController));

/**
 * @swagger
 * /collections:
 *   get:
 *     summary: Get user's collections
 *     tags: [Collections]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/limitParam'
 *       - $ref: '#/components/parameters/offsetParam'
 *     responses:
 *       200:
 *         description: List of user's collections
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PaginatedResponse'
 *       401:
 *         description: Unauthorized
 */
router.get('/', collectionsController.getCollections.bind(collectionsController));

/**
 * @swagger
 * /collections/{id}:
 *   get:
 *     summary: Get collection by ID with items
 *     tags: [Collections]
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
 *         description: Collection details with items
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Collection'
 *       404:
 *         description: Collection not found
 *       401:
 *         description: Unauthorized
 */
router.get('/:id', collectionsController.getCollectionById.bind(collectionsController));

/**
 * @swagger
 * /collections/{id}:
 *   patch:
 *     summary: Update a collection
 *     tags: [Collections]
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
 *               description:
 *                 type: string
 *               isPublic:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Collection updated
 *       404:
 *         description: Collection not found
 *       401:
 *         description: Unauthorized
 */
router.patch('/:id', collectionsController.updateCollection.bind(collectionsController));

/**
 * @swagger
 * /collections/{id}:
 *   delete:
 *     summary: Delete a collection
 *     tags: [Collections]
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
 *         description: Collection deleted
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *       404:
 *         description: Collection not found
 *       401:
 *         description: Unauthorized
 */
router.delete('/:id', collectionsController.deleteCollection.bind(collectionsController));

/**
 * @swagger
 * /collections/{id}/items:
 *   post:
 *     summary: Add an item to a collection
 *     tags: [Collections]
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
 *             required:
 *               - imageId
 *             properties:
 *               imageId:
 *                 type: string
 *                 format: uuid
 *               order:
 *                 type: integer
 *     responses:
 *       201:
 *         description: Item added to collection
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CollectionItem'
 *       400:
 *         description: Image already in collection
 *       404:
 *         description: Collection or image not found
 *       401:
 *         description: Unauthorized
 */
router.post('/:id/items', collectionsController.addItem.bind(collectionsController));

/**
 * @swagger
 * /collections/{id}/items/{itemId}:
 *   delete:
 *     summary: Remove an item from a collection
 *     tags: [Collections]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: itemId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Item removed from collection
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *       404:
 *         description: Item not found
 *       401:
 *         description: Unauthorized
 */
router.delete('/:id/items/:itemId', collectionsController.removeItem.bind(collectionsController));

/**
 * @swagger
 * /collections/{id}/reorder:
 *   put:
 *     summary: Reorder items in a collection
 *     tags: [Collections]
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
 *             required:
 *               - items
 *             properties:
 *               items:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                     order:
 *                       type: integer
 *     responses:
 *       200:
 *         description: Items reordered
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *       404:
 *         description: Collection not found
 *       401:
 *         description: Unauthorized
 */
router.put('/:id/reorder', collectionsController.reorderItems.bind(collectionsController));

export default router;
