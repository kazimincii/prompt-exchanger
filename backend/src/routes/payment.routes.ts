/**
 * Payment Routes
 * 
 * Stripe checkout, subscription ve billing endpoint'leri
 */

import { Router, Request, Response } from 'express';
import express from 'express';
import { stripeService, SUBSCRIPTION_PLANS } from '../services/stripe.service';
import { asyncHandler } from '../utils/asyncHandler';
import { authenticate } from '../middleware/auth.middleware';
import { logger } from '../utils/logger';

const router = Router();

// ============================================
// PUBLIC ROUTES
// ============================================

/**
 * @route GET /api/payments/plans
 * @desc Get available subscription plans
 */
router.get('/plans', asyncHandler(async (_req: Request, res: Response) => {
  const plans = stripeService.getPlans();

  res.json({
    success: true,
    data: plans.map(plan => ({
      id: plan.id,
      name: plan.name,
      description: plan.description,
      features: plan.features,
      priceMonthly: plan.priceMonthly,
      priceYearly: plan.priceYearly,
      stripePriceIdMonthly: plan.stripePriceIdMonthly,
      stripePriceIdYearly: plan.stripePriceIdYearly,
      credits: plan.credits === -1 ? 'Unlimited' : plan.credits,
      popular: plan.popular || false,
    })),
  });
}));

/**
 * @route POST /api/payments/webhook
 * @desc Stripe webhook handler
 */
router.post('/webhook', express.raw({ type: 'application/json' }), asyncHandler(async (req: Request, res: Response) => {
  const sig = req.headers['stripe-signature'];

  if (!sig) {
    return res.status(400).send('Webhook Error: No signature');
  }

  try {
    const event = stripeService.verifyWebhookSignature(req.body, sig as string);
    await stripeService.handleWebhookEvent(event);
    res.json({ received: true });
  } catch (err: any) {
    logger.error(`Webhook Error: ${err.message}`);
    res.status(400).send(`Webhook Error: ${err.message}`);
  }
}));

// ============================================
// PROTECTED ROUTES
// ============================================

router.use(authenticate);

/**
 * @route POST /api/payments/checkout
 * @desc Create checkout session
 */
router.post('/checkout', asyncHandler(async (req: Request, res: Response) => {
  const { priceId, billingCycle } = req.body;
  const userId = req.user!.id;

  if (!priceId) {
    return res.status(400).json({
      success: false,
      error: 'Price ID is required',
    });
  }

  // Get the correct price ID based on billing cycle
  const plan = SUBSCRIPTION_PLANS.find(p => 
    p.stripePriceIdMonthly === priceId || p.stripePriceIdYearly === priceId
  );

  if (!plan) {
    return res.status(400).json({
      success: false,
      error: 'Invalid price ID',
    });
  }

  const actualPriceId = billingCycle === 'yearly' 
    ? plan.stripePriceIdYearly 
    : plan.stripePriceIdMonthly;

  const baseUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
  
  const checkoutUrl = await stripeService.createCheckoutSession({
    userId,
    priceId: actualPriceId,
    successUrl: `${baseUrl}/subscription/success?session_id={CHECKOUT_SESSION_ID}`,
    cancelUrl: `${baseUrl}/pricing`,
    metadata: {
      planId: plan.id,
      billingCycle: billingCycle || 'monthly',
    },
  });

  res.json({
    success: true,
    data: { url: checkoutUrl },
  });
}));

/**
 * @route POST /api/payments/portal
 * @desc Create billing portal session
 */
router.post('/portal', asyncHandler(async (req: Request, res: Response) => {
  const userId = req.user!.id;

  // Get user's Stripe customer ID
  const { subscription } = await stripeService.getUserSubscription(userId);

  if (!subscription) {
    return res.status(400).json({
      success: false,
      error: 'No active subscription found',
    });
  }

  const customerId = subscription.customer as string;
  const baseUrl = process.env.FRONTEND_URL || 'http://localhost:3000';

  const portalUrl = await stripeService.createPortalSession({
    customerId,
    returnUrl: `${baseUrl}/settings/subscription`,
  });

  res.json({
    success: true,
    data: { url: portalUrl },
  });
}));

/**
 * @route GET /api/payments/subscription
 * @desc Get current subscription
 */
router.get('/subscription', asyncHandler(async (req: Request, res: Response) => {
  const userId = req.user!.id;
  const { subscription, plan } = await stripeService.getUserSubscription(userId);

  res.json({
    success: true,
    data: {
      plan: {
        id: plan.id,
        name: plan.name,
        features: plan.features,
        credits: plan.credits === -1 ? 'Unlimited' : plan.credits,
      },
      subscription: subscription ? {
        id: subscription.id,
        status: subscription.status,
        currentPeriodEnd: new Date(subscription.current_period_end * 1000),
        cancelAtPeriodEnd: subscription.cancel_at_period_end,
      } : null,
    },
  });
}));

/**
 * @route POST /api/payments/cancel
 * @desc Cancel subscription
 */
router.post('/cancel', asyncHandler(async (req: Request, res: Response) => {
  const userId = req.user!.id;
  const { subscription } = await stripeService.getUserSubscription(userId);

  if (!subscription) {
    return res.status(400).json({
      success: false,
      error: 'No active subscription found',
    });
  }

  await stripeService.cancelSubscription(subscription.id);

  res.json({
    success: true,
    message: 'Subscription cancelled successfully',
  });
}));

/**
 * @route GET /api/payments/credits
 * @desc Get user credits
 */
router.get('/credits', asyncHandler(async (req: Request, res: Response) => {
  const userId = req.user!.id;
  const { hasCredits, remaining, isUnlimited } = await stripeService.checkCredits(userId);

  res.json({
    success: true,
    data: {
      credits: isUnlimited ? 'Unlimited' : remaining,
      hasCredits,
      isUnlimited,
    },
  });
}));

export default router;
