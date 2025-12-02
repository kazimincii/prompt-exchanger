import { Request, Response } from 'express';
import { AuthService } from '../services/auth.service';
import { AuthRequest } from '../middleware/auth.middleware';
import { logger } from '../utils/logger';

const authService = new AuthService();

export class AuthController {
  async register(req: Request, res: Response) {
    try {
      const { email, password, username, firstName, lastName } = req.body;

      // Basic validation
      if (!email || !password) {
        return res.status(400).json({
          error: 'Validation Error',
          message: 'Email and password are required',
        });
      }

      if (password.length < 6) {
        return res.status(400).json({
          error: 'Validation Error',
          message: 'Password must be at least 6 characters',
        });
      }

      const result = await authService.register({
        email,
        password,
        username,
        firstName,
        lastName,
      }, { ip: req.ip, userAgent: req.headers['user-agent'] as string | undefined });

      res.status(201).json({
        success: true,
        message: 'User registered successfully',
        data: result,
      });
    } catch (error: any) {
      logger.error('Register error:', error);
      res.status(400).json({
        error: 'Registration Failed',
        message: error.message,
      });
    }
  }

  async login(req: Request, res: Response) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({
          error: 'Validation Error',
          message: 'Email and password are required',
        });
      }

      const result = await authService.login({ email, password }, { ip: req.ip, userAgent: req.headers['user-agent'] as string | undefined });

      res.status(200).json({
        success: true,
        message: 'Login successful',
        data: result,
      });
    } catch (error: any) {
      logger.error('Login error:', error);
      res.status(401).json({
        error: 'Login Failed',
        message: error.message,
      });
    }
  }

  async refresh(req: Request, res: Response) {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        return res.status(400).json({
          error: 'Validation Error',
          message: 'Refresh token is required',
        });
      }

      const result = await authService.refresh(refreshToken, { ip: req.ip, userAgent: req.headers['user-agent'] as string | undefined });

      res.status(200).json({
        success: true,
        message: 'Token refreshed successfully',
        data: result,
      });
    } catch (error: any) {
      logger.error('Refresh error:', error);
      res.status(401).json({
        error: 'Refresh Failed',
        message: error.message,
      });
    }
  }

  async logout(req: Request, res: Response) {
    try {
      const { refreshToken, allDevices } = req.body;

      if (!refreshToken) {
        return res.status(400).json({
          error: 'Validation Error',
          message: 'Refresh token is required',
        });
      }

      await authService.logout(refreshToken, allDevices === true);

      res.status(200).json({
        message: 'Logout successful',
      });
    } catch (error: any) {
      logger.error('Logout error:', error);
      res.status(400).json({
        error: 'Logout Failed',
        message: error.message,
      });
    }
  }

  async me(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({
          error: 'Unauthorized',
          message: 'Authentication required',
        });
      }

      const user = await authService.getMe(req.user.userId);

      res.status(200).json({
        data: user,
      });
    } catch (error: any) {
      logger.error('Get me error:', error);
      res.status(400).json({
        error: 'Failed',
        message: error.message,
      });
    }
  }
}
