import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';

// ============================================
// RECAPTCHA VERIFICATION MIDDLEWARE
// ============================================

const RECAPTCHA_SECRET_KEY = process.env.RECAPTCHA_SECRET_KEY;
const RECAPTCHA_VERIFY_URL = 'https://www.google.com/recaptcha/api/siteverify';
const MIN_SCORE_THRESHOLD = 0.5; // Minimum score for v3 (0.0 - 1.0)

interface RecaptchaResponse {
  success: boolean;
  score?: number; // v3 only
  action?: string; // v3 only
  challenge_ts?: string;
  hostname?: string;
  'error-codes'?: string[];
}

/**
 * Verify reCAPTCHA token with Google
 */
async function verifyRecaptchaToken(token: string, remoteIp?: string): Promise<RecaptchaResponse> {
  if (!RECAPTCHA_SECRET_KEY) {
    logger.warn('RECAPTCHA_SECRET_KEY not configured');
    return { success: true }; // Skip verification if not configured
  }

  try {
    const params = new URLSearchParams({
      secret: RECAPTCHA_SECRET_KEY,
      response: token,
    });

    if (remoteIp) {
      params.append('remoteip', remoteIp);
    }

    const response = await fetch(RECAPTCHA_VERIFY_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: params.toString(),
    });

    const data = (await response.json()) as RecaptchaResponse;
    return data;
  } catch (error) {
    logger.error('reCAPTCHA verification failed:', error);
    return { success: false, 'error-codes': ['verification-failed'] };
  }
}

/**
 * reCAPTCHA v3 verification middleware
 * Expects token in request body as 'recaptchaToken'
 */
export function verifyRecaptchaV3(expectedAction?: string, minScore: number = MIN_SCORE_THRESHOLD) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    // Skip in development if not configured
    if (!RECAPTCHA_SECRET_KEY && process.env.NODE_ENV !== 'production') {
      logger.debug('Skipping reCAPTCHA verification (not configured)');
      next();
      return;
    }

    const token = req.body.recaptchaToken || req.headers['x-recaptcha-token'];

    if (!token) {
      logger.warn('reCAPTCHA token missing', {
        ip: req.ip,
        path: req.path,
      });

      res.status(400).json({
        error: 'Bad Request',
        message: 'reCAPTCHA verification required',
        code: 'RECAPTCHA_REQUIRED',
      });
      return;
    }

    const result = await verifyRecaptchaToken(token, req.ip);

    if (!result.success) {
      logger.warn('reCAPTCHA verification failed', {
        ip: req.ip,
        path: req.path,
        errors: result['error-codes'],
      });

      res.status(400).json({
        error: 'Bad Request',
        message: 'reCAPTCHA verification failed',
        code: 'RECAPTCHA_FAILED',
      });
      return;
    }

    // Check score for v3
    if (result.score !== undefined && result.score < minScore) {
      logger.warn('reCAPTCHA score too low', {
        ip: req.ip,
        path: req.path,
        score: result.score,
        threshold: minScore,
      });

      res.status(400).json({
        error: 'Bad Request',
        message: 'reCAPTCHA verification failed',
        code: 'RECAPTCHA_LOW_SCORE',
      });
      return;
    }

    // Check action for v3
    if (expectedAction && result.action !== expectedAction) {
      logger.warn('reCAPTCHA action mismatch', {
        ip: req.ip,
        path: req.path,
        expected: expectedAction,
        received: result.action,
      });

      res.status(400).json({
        error: 'Bad Request',
        message: 'reCAPTCHA verification failed',
        code: 'RECAPTCHA_ACTION_MISMATCH',
      });
      return;
    }

    // Remove token from body to prevent it from being processed
    delete req.body.recaptchaToken;

    logger.debug('reCAPTCHA verification successful', {
      ip: req.ip,
      path: req.path,
      score: result.score,
      action: result.action,
    });

    next();
  };
}

/**
 * reCAPTCHA v2 verification middleware
 * Expects token in request body as 'g-recaptcha-response'
 */
export function verifyRecaptchaV2() {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    // Skip in development if not configured
    if (!RECAPTCHA_SECRET_KEY && process.env.NODE_ENV !== 'production') {
      logger.debug('Skipping reCAPTCHA verification (not configured)');
      next();
      return;
    }

    const token = req.body['g-recaptcha-response'] || req.body.recaptchaToken;

    if (!token) {
      logger.warn('reCAPTCHA token missing', {
        ip: req.ip,
        path: req.path,
      });

      res.status(400).json({
        error: 'Bad Request',
        message: 'Please complete the CAPTCHA',
        code: 'RECAPTCHA_REQUIRED',
      });
      return;
    }

    const result = await verifyRecaptchaToken(token, req.ip);

    if (!result.success) {
      logger.warn('reCAPTCHA verification failed', {
        ip: req.ip,
        path: req.path,
        errors: result['error-codes'],
      });

      res.status(400).json({
        error: 'Bad Request',
        message: 'CAPTCHA verification failed. Please try again.',
        code: 'RECAPTCHA_FAILED',
      });
      return;
    }

    // Remove token from body
    delete req.body['g-recaptcha-response'];
    delete req.body.recaptchaToken;

    logger.debug('reCAPTCHA v2 verification successful', {
      ip: req.ip,
      path: req.path,
    });

    next();
  };
}

/**
 * Optional reCAPTCHA middleware - only verifies if token is present
 */
export function optionalRecaptcha(minScore: number = MIN_SCORE_THRESHOLD) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const token = req.body.recaptchaToken || req.headers['x-recaptcha-token'];

    if (!token) {
      // No token provided, skip verification
      next();
      return;
    }

    // Token provided, verify it
    const verifyMiddleware = verifyRecaptchaV3(undefined, minScore);
    await verifyMiddleware(req, res, next);
  };
}

export default {
  verifyRecaptchaV3,
  verifyRecaptchaV2,
  optionalRecaptcha,
  verifyRecaptchaToken,
};
