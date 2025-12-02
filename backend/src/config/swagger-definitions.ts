/**
 * ===================================
 * SWAGGER DEFINITIONS
 * ===================================
 * OpenAPI 3.0 component definitions for FLUX AI PRO API
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     # ============ API Keys ============
 *     ApiKey:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         name:
 *           type: string
 *         scopes:
 *           type: array
 *           items:
 *             type: string
 *         lastUsedAt:
 *           type: string
 *           format: date-time
 *           nullable: true
 *         expiresAt:
 *           type: string
 *           format: date-time
 *           nullable: true
 *         createdAt:
 *           type: string
 *           format: date-time
 *         isExpired:
 *           type: boolean
 *         daysUntilExpiry:
 *           type: integer
 *           nullable: true
 * 
 *     CreateApiKeyRequest:
 *       type: object
 *       required:
 *         - name
 *       properties:
 *         name:
 *           type: string
 *           minLength: 1
 *           maxLength: 100
 *         permissions:
 *           type: object
 *           properties:
 *             imageGeneration:
 *               type: boolean
 *               default: true
 *             videoGeneration:
 *               type: boolean
 *               default: false
 *             marketplace:
 *               type: boolean
 *               default: false
 *             templates:
 *               type: boolean
 *               default: true
 *             analytics:
 *               type: boolean
 *               default: false
 *         expiresInDays:
 *           type: integer
 *           minimum: 1
 *           maximum: 365
 * 
 *     ApiKeyCreatedResponse:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         name:
 *           type: string
 *         key:
 *           type: string
 *           description: Plain API key (shown only once)
 *         permissions:
 *           type: object
 *         expiresAt:
 *           type: string
 *           format: date-time
 *         createdAt:
 *           type: string
 *           format: date-time
 *         warning:
 *           type: string
 * 
 *     ApiKeyStats:
 *       type: object
 *       properties:
 *         keyId:
 *           type: string
 *         keyName:
 *           type: string
 *         today:
 *           type: object
 *           properties:
 *             totalRequests:
 *               type: integer
 *             successfulRequests:
 *               type: integer
 *             failedRequests:
 *               type: integer
 *             avgResponseTime:
 *               type: number
 *         allTime:
 *           type: object
 *           properties:
 *             totalRequests:
 *               type: integer
 *         lastUsedAt:
 *           type: string
 *           format: date-time
 *         createdAt:
 *           type: string
 *           format: date-time
 *         daysActive:
 *           type: integer
 *         isExpired:
 *           type: boolean
 *         expiresAt:
 *           type: string
 *           format: date-time
 * 
 *     # ============ Collections ============
 *     Collection:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         name:
 *           type: string
 *         description:
 *           type: string
 *         isPublic:
 *           type: boolean
 *         userId:
 *           type: string
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *         _count:
 *           type: object
 *           properties:
 *             items:
 *               type: integer
 * 
 *     CreateCollectionRequest:
 *       type: object
 *       required:
 *         - name
 *       properties:
 *         name:
 *           type: string
 *           minLength: 1
 *           maxLength: 100
 *         description:
 *           type: string
 *           maxLength: 500
 *         isPublic:
 *           type: boolean
 *           default: false
 * 
 *     CollectionItem:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         collectionId:
 *           type: string
 *         imageId:
 *           type: string
 *         order:
 *           type: integer
 *         image:
 *           $ref: '#/components/schemas/ImageSummary'
 * 
 *     ImageSummary:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         url:
 *           type: string
 *         thumbnailUrl:
 *           type: string
 *         prompt:
 *           type: string
 *         model:
 *           type: string
 *         width:
 *           type: integer
 *         height:
 *           type: integer
 *         createdAt:
 *           type: string
 *           format: date-time
 * 
 *     # ============ Social ============
 *     Follow:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         followerId:
 *           type: string
 *         followingId:
 *           type: string
 *         createdAt:
 *           type: string
 *           format: date-time
 *         following:
 *           $ref: '#/components/schemas/UserSummary'
 * 
 *     UserSummary:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         username:
 *           type: string
 *         avatar:
 *           type: string
 *         firstName:
 *           type: string
 *         lastName:
 *           type: string
 * 
 *     ImageLike:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         userId:
 *           type: string
 *         imageId:
 *           type: string
 *         createdAt:
 *           type: string
 *           format: date-time
 * 
 *     ImageComment:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         userId:
 *           type: string
 *         imageId:
 *           type: string
 *         content:
 *           type: string
 *         parentId:
 *           type: string
 *           nullable: true
 *         createdAt:
 *           type: string
 *           format: date-time
 *         user:
 *           $ref: '#/components/schemas/UserSummary'
 *         replies:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/ImageComment'
 * 
 *     CreateCommentRequest:
 *       type: object
 *       required:
 *         - content
 *       properties:
 *         content:
 *           type: string
 *           minLength: 1
 *         parentId:
 *           type: string
 *           description: Parent comment ID for replies
 * 
 *     # ============ 2FA ============
 *     TwoFactorSetupResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         data:
 *           type: object
 *           properties:
 *             secret:
 *               type: string
 *             qrCode:
 *               type: string
 *               description: Base64 encoded QR code image
 *             backupCodes:
 *               type: array
 *               items:
 *                 type: string
 *         message:
 *           type: string
 * 
 *     TwoFactorVerifyRequest:
 *       type: object
 *       required:
 *         - token
 *       properties:
 *         token:
 *           type: string
 *           description: 6-digit TOTP code
 * 
 *     TwoFactorDisableRequest:
 *       type: object
 *       required:
 *         - password
 *       properties:
 *         password:
 *           type: string
 * 
 *     TwoFactorValidateRequest:
 *       type: object
 *       required:
 *         - userId
 *         - token
 *       properties:
 *         userId:
 *           type: string
 *         token:
 *           type: string
 * 
 *     TwoFactorStatusResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         data:
 *           type: object
 *           properties:
 *             enabled:
 *               type: boolean
 *             backupCodesRemaining:
 *               type: integer
 * 
 *     # ============ Batch ============
 *     BatchGenerationRequest:
 *       type: object
 *       required:
 *         - prompt
 *         - variations
 *       properties:
 *         prompt:
 *           type: string
 *         negativePrompt:
 *           type: string
 *         variations:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               model:
 *                 type: string
 *               width:
 *                 type: integer
 *               height:
 *                 type: integer
 *               steps:
 *                 type: integer
 *               seed:
 *                 type: integer
 *         webhookUrl:
 *           type: string
 *           format: uri
 * 
 *     BatchStatus:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         status:
 *           type: string
 *           enum: [pending, processing, completed, failed, cancelled]
 *         totalItems:
 *           type: integer
 *         completedItems:
 *           type: integer
 *         failedItems:
 *           type: integer
 *         results:
 *           type: array
 *           items:
 *             type: object
 *         createdAt:
 *           type: string
 *           format: date-time
 *         completedAt:
 *           type: string
 *           format: date-time
 * 
 *     # ============ Workflow ============
 *     Workflow:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         name:
 *           type: string
 *         description:
 *           type: string
 *         nodes:
 *           type: array
 *           items:
 *             type: object
 *         edges:
 *           type: array
 *           items:
 *             type: object
 *         isPublic:
 *           type: boolean
 *         shareToken:
 *           type: string
 *         tags:
 *           type: array
 *           items:
 *             type: string
 *         userId:
 *           type: string
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 * 
 *     CreateWorkflowRequest:
 *       type: object
 *       required:
 *         - name
 *       properties:
 *         name:
 *           type: string
 *         description:
 *           type: string
 *         nodes:
 *           type: array
 *           items:
 *             type: object
 *         edges:
 *           type: array
 *           items:
 *             type: object
 *         isPublic:
 *           type: boolean
 *           default: false
 *         tags:
 *           type: array
 *           items:
 *             type: string
 * 
 *     # ============ Common ============
 *     PaginatedResponse:
 *       type: object
 *       properties:
 *         data:
 *           type: array
 *           items: {}
 *         pagination:
 *           type: object
 *           properties:
 *             total:
 *               type: integer
 *             limit:
 *               type: integer
 *             offset:
 *               type: integer
 *             hasMore:
 *               type: boolean
 * 
 *     SuccessResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         message:
 *           type: string
 * 
 *     ErrorResponse:
 *       type: object
 *       properties:
 *         error:
 *           type: string
 *         message:
 *           type: string
 *         details:
 *           type: array
 *           items:
 *             type: object
 * 
 *   parameters:
 *     limitParam:
 *       name: limit
 *       in: query
 *       schema:
 *         type: integer
 *         default: 20
 *         minimum: 1
 *         maximum: 100
 *       description: Number of items to return
 * 
 *     offsetParam:
 *       name: offset
 *       in: query
 *       schema:
 *         type: integer
 *         default: 0
 *         minimum: 0
 *       description: Number of items to skip
 * 
 *     searchParam:
 *       name: search
 *       in: query
 *       schema:
 *         type: string
 *       description: Search query
 */

export {};
