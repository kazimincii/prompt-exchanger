import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { authenticateToken } from '../middleware/auth.middleware';
import { authLimiter, registerLimiter, refreshLimiter } from '../middleware/rateLimiter.middleware';
import { validateBody } from '../middleware/validation.middleware';
import { loginSchema, logoutSchema, refreshSchema, registerSchema } from '../schemas/auth.schema';

const router = Router();
const authController = new AuthController();

/**
 * @route POST /api/auth/register
 * @desc Register a new user
 * @access Public
 */
router.post('/register', registerLimiter, validateBody(registerSchema), (req, res) => authController.register(req, res));

/**
 * @route POST /api/auth/login
 * @desc Login user
 * @access Public
 */
router.post('/login', authLimiter, validateBody(loginSchema), (req, res) => authController.login(req, res));

/**
 * @route POST /api/auth/refresh
 * @desc Refresh access token
 * @access Public
 */
router.post('/refresh', refreshLimiter, validateBody(refreshSchema), (req, res) => authController.refresh(req, res));

/**
 * @route POST /api/auth/logout
 * @desc Logout user
 * @access Public
 */
router.post('/logout', validateBody(logoutSchema), (req, res) => authController.logout(req, res));

/**
 * @route GET /api/auth/me
 * @desc Get current user
 * @access Private
 */
router.get('/me', authenticateToken, (req, res) =>
  authController.me(req, res)
);

export default router;
