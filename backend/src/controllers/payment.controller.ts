import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { stripeService } from '../services/stripe.service';
import { logger } from '../utils/logger';
import { prisma } from '../config/database';

export class PaymentController {
  /**
   * Get available subscription plans
   */
  getPlans(_req: AuthRequest, res: Response) {
    try {
      const plans = stripeService.getPlans();
      res.json({
        success: true,
        data: plans,
      });
    } catch (error) {
      logger.error('Error fetching plans:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch plans',
      });
    }
  }

  /**
   * Create a checkout session for subscription
   */
  async createCheckoutSession(req: AuthRequest, res: Response) {
    try {
      const userId = req.user?.userId;
      const { priceId, successUrl, cancelUrl } = req.body;

      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Unauthorized',
        });
      }

      if (!priceId || !successUrl || !cancelUrl) {
        return res.status(400).json({
          success: false,
          message: 'Missing required parameters',
        });
      }

      const sessionUrl = await stripeService.createCheckoutSession({
        userId,
        priceId,
        successUrl,
        cancelUrl,
      });

      res.json({
        success: true,
        data: { url: sessionUrl },
      });
    } catch (error) {
      logger.error('Error creating checkout session:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to create checkout session',
      });
    }
  }

  /**
   * Create a customer portal session for managing subscription
   */
  async createPortalSession(req: AuthRequest, res: Response) {
    try {
      const userId = req.user?.userId;
      const { returnUrl } = req.body;

      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Unauthorized',
        });
      }

      // In a real app, we would fetch the customer ID from the database
      // For now, we'll try to get it from the service's mock store or similar
      // This part might need adjustment based on how we store customer IDs
      // const userSubscription = await stripeService.getUserSubscription(userId);
      
      // If we can't find the subscription/customer easily in the mock, 
      // we might need to rely on the frontend to pass the customer ID or 
      // update the service to expose a way to get customer ID.
      // For this implementation, let's assume we can get it or fail gracefully.
      
      // Hack: We need the customer ID. 
      // In the real implementation, this would be `req.user.stripeCustomerId`
      // Let's assume the service can handle looking it up if we pass the user ID to a helper,
      // but the service method `createPortalSession` takes `customerId`.
      
      // Let's try to get it via `getOrCreateCustomer` which returns the ID
      const user = await prisma.user.findUnique({ where: { id: userId } });
      if (!user) throw new Error('User not found');
      
      const customerId = await stripeService.getOrCreateCustomer(userId, user.email, `${user.firstName} ${user.lastName}`);

      const sessionUrl = await stripeService.createPortalSession({
        customerId,
        returnUrl: returnUrl || process.env.FRONTEND_URL || 'http://localhost:3000',
      });

      res.json({
        success: true,
        data: { url: sessionUrl },
      });
    } catch (error) {
      logger.error('Error creating portal session:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to create portal session',
      });
    }
  }

  /**
   * Get user's subscription status
   */
  async getSubscriptionStatus(req: AuthRequest, res: Response) {
    try {
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Unauthorized',
        });
      }

      const subscription = await stripeService.getUserSubscription(userId);

      res.json({
        success: true,
        data: subscription,
      });
    } catch (error) {
      logger.error('Error fetching subscription status:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch subscription status',
      });
    }
  }

  /**
   * Stripe Webhook handler
   * Note: This endpoint must be configured with express.raw() middleware
   */
  async handleWebhook(req: Request & { rawBody?: Buffer }, res: Response) {
    const sig = req.headers['stripe-signature'];

    if (!sig) {
      return res.status(400).send('Webhook Error: No signature');
    }

    try {
      // Stripe needs the raw body for webhook signature verification
      // The rawBody should be set by express.raw() middleware in app.ts
      // Note: Ensure raw body middleware is configured for this route
      const rawBody = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
      const event = stripeService.verifyWebhookSignature(rawBody, sig as string);

      await stripeService.handleWebhookEvent(event);

      res.json({ received: true });
    } catch (err: any) {
      logger.error(`Webhook Error: ${err.message}`);
      res.status(400).send(`Webhook Error: ${err.message}`);
    }
  }
}

export const paymentController = new PaymentController();
