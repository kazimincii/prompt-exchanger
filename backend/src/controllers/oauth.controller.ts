import { Request, Response } from 'express';
import { generateAccessToken, generateRefreshToken } from '../lib/jwt';
import { logger } from '../utils/logger';

export class OAuthController {
  /**
   * OAuth Callback Handler
   * Successful login generates access + refresh tokens and redirects to frontend
   */
  async handleCallback(req: Request, res: Response) {
    try {
      const user = req.user as any;

      if (!user) {
        const error = encodeURIComponent('Authentication failed');
        return res.redirect(`${process.env.FRONTEND_URL}/login?error=${error}`);
      }

      // Generate access and refresh tokens
      const payload = {
        userId: user.id,
        email: user.email,
        role: user.role || 'user',
      };

      const accessToken = generateAccessToken(payload);
      const refreshToken = generateRefreshToken(payload);

      // Prepare user data for frontend
      const userData = {
        id: user.id,
        email: user.email,
        username: user.username || user.email?.split('@')[0],
        name: user.name || user.username,
        role: user.role || 'user',
        credits: user.credits || 0,
        avatar: user.avatar,
        createdAt: user.createdAt || new Date().toISOString(),
      };

      // Build callback URL with tokens and user data
      const callbackUrl = new URL(`${process.env.FRONTEND_URL}/auth/callback`);
      callbackUrl.searchParams.set('accessToken', accessToken);
      callbackUrl.searchParams.set('refreshToken', refreshToken);
      callbackUrl.searchParams.set('user', JSON.stringify(userData));

      // Add redirect parameter if exists
      const redirectTo = req.query.redirect as string;
      if (redirectTo) {
        callbackUrl.searchParams.set('redirect', redirectTo);
      }

      // Redirect to frontend callback page
      res.redirect(callbackUrl.toString());
    } catch (error) {
      logger.error('OAuth Callback Error:', error);
      const errorMsg = encodeURIComponent('Server error during authentication');
      res.redirect(`${process.env.FRONTEND_URL}/login?error=${errorMsg}`);
    }
  }
}

export const oauthController = new OAuthController();
