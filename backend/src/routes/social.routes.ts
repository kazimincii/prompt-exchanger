import { Router } from 'express';
import { socialController } from '../controllers/social.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// All routes require authentication
router.use(authenticate);

/**
 * @swagger
 * /social/feed:
 *   get:
 *     summary: Get activity feed from followed users
 *     tags: [Social]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/limitParam'
 *       - $ref: '#/components/parameters/offsetParam'
 *     responses:
 *       200:
 *         description: Activity feed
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
 *                     type: object
 *                     properties:
 *                       type:
 *                         type: string
 *                       id:
 *                         type: string
 *                       url:
 *                         type: string
 *                       prompt:
 *                         type: string
 *                       likeCount:
 *                         type: integer
 *                       commentCount:
 *                         type: integer
 *                       isLiked:
 *                         type: boolean
 *                       user:
 *                         $ref: '#/components/schemas/UserSummary'
 *                 pagination:
 *                   type: object
 *       401:
 *         description: Unauthorized
 */
router.get('/feed', socialController.getActivityFeed.bind(socialController));

/**
 * @swagger
 * /social/users/{userId}/follow:
 *   post:
 *     summary: Follow a user
 *     tags: [Social]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *         description: User ID to follow
 *     responses:
 *       201:
 *         description: Successfully followed user
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   $ref: '#/components/schemas/Follow'
 *       400:
 *         description: Cannot follow yourself
 *       404:
 *         description: User not found
 *       409:
 *         description: Already following this user
 *       401:
 *         description: Unauthorized
 */
router.post('/users/:userId/follow', socialController.follow.bind(socialController));

/**
 * @swagger
 * /social/users/{userId}/follow:
 *   delete:
 *     summary: Unfollow a user
 *     tags: [Social]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Successfully unfollowed user
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *       404:
 *         description: Follow relationship not found
 *       401:
 *         description: Unauthorized
 */
router.delete('/users/:userId/follow', socialController.unfollow.bind(socialController));

/**
 * @swagger
 * /social/users/{userId}/followers:
 *   get:
 *     summary: Get user's followers
 *     tags: [Social]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *       - $ref: '#/components/parameters/limitParam'
 *       - $ref: '#/components/parameters/offsetParam'
 *     responses:
 *       200:
 *         description: List of followers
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
 *                     $ref: '#/components/schemas/UserSummary'
 *                 pagination:
 *                   type: object
 *       401:
 *         description: Unauthorized
 */
router.get('/users/:userId/followers', socialController.getFollowers.bind(socialController));

/**
 * @swagger
 * /social/users/{userId}/following:
 *   get:
 *     summary: Get users that a user is following
 *     tags: [Social]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *       - $ref: '#/components/parameters/limitParam'
 *       - $ref: '#/components/parameters/offsetParam'
 *     responses:
 *       200:
 *         description: List of following users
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
 *                     $ref: '#/components/schemas/UserSummary'
 *                 pagination:
 *                   type: object
 *       401:
 *         description: Unauthorized
 */
router.get('/users/:userId/following', socialController.getFollowing.bind(socialController));

/**
 * @swagger
 * /social/images/{imageId}/like:
 *   post:
 *     summary: Like an image
 *     tags: [Social]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: imageId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       201:
 *         description: Image liked successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   $ref: '#/components/schemas/ImageLike'
 *       404:
 *         description: Image not found
 *       409:
 *         description: Image already liked
 *       401:
 *         description: Unauthorized
 */
router.post('/images/:imageId/like', socialController.likeImage.bind(socialController));

/**
 * @swagger
 * /social/images/{imageId}/like:
 *   delete:
 *     summary: Unlike an image
 *     tags: [Social]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: imageId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Image unliked successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *       404:
 *         description: Like not found
 *       401:
 *         description: Unauthorized
 */
router.delete('/images/:imageId/like', socialController.unlikeImage.bind(socialController));

/**
 * @swagger
 * /social/images/{imageId}/comments:
 *   post:
 *     summary: Comment on an image
 *     tags: [Social]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: imageId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateCommentRequest'
 *     responses:
 *       201:
 *         description: Comment added successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   $ref: '#/components/schemas/ImageComment'
 *       400:
 *         description: Comment content is required
 *       404:
 *         description: Image or parent comment not found
 *       401:
 *         description: Unauthorized
 */
router.post('/images/:imageId/comments', socialController.commentOnImage.bind(socialController));

/**
 * @swagger
 * /social/images/{imageId}/comments:
 *   get:
 *     summary: Get comments for an image
 *     tags: [Social]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: imageId
 *         required: true
 *         schema:
 *           type: string
 *       - $ref: '#/components/parameters/limitParam'
 *       - $ref: '#/components/parameters/offsetParam'
 *     responses:
 *       200:
 *         description: List of comments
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
 *                     $ref: '#/components/schemas/ImageComment'
 *                 pagination:
 *                   type: object
 *       401:
 *         description: Unauthorized
 */
router.get('/images/:imageId/comments', socialController.getImageComments.bind(socialController));

/**
 * @swagger
 * /social/comments/{commentId}:
 *   delete:
 *     summary: Delete a comment
 *     tags: [Social]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: commentId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Comment deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *       403:
 *         description: Can only delete your own comments
 *       404:
 *         description: Comment not found
 *       401:
 *         description: Unauthorized
 */
router.delete('/comments/:commentId', socialController.deleteComment.bind(socialController));

export default router;
