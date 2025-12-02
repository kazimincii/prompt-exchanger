/**
 * Stripe Payment Service
 * 
 * Stripe entegrasyonu - Checkout, Subscription ve Webhook yönetimi
 * 
 * Note: This is a simplified mock implementation.
 * For production, add stripeCustomerId, stripeSubscriptionId, 
 * subscriptionPlan, and subscriptionStatus fields to User model in Prisma schema.
 */

import Stripe from 'stripe';
import { PrismaClient } from '@prisma/client';
import { logger } from '../utils/logger';

// ============================================
// STRIPE CLIENT INITIALIZATION
// ============================================

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2024-04-10' as Stripe.LatestApiVersion,
  typescript: true,
});

const prisma = new PrismaClient();

// ============================================
// TYPES
// ============================================

export interface CreateCheckoutParams {
  userId: string;
  priceId: string;
  successUrl: string;
  cancelUrl: string;
  metadata?: Record<string, string>;
}

export interface CreatePortalParams {
  customerId: string;
  returnUrl: string;
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  description: string;
  features: string[];
  priceMonthly: number;
  priceYearly: number;
  stripePriceIdMonthly: string;
  stripePriceIdYearly: string;
  credits: number;
  popular?: boolean;
}

interface UserSubscriptionData {
  stripeCustomerId?: string;
  stripeSubscriptionId?: string | null;
  subscriptionPlan: string;
  subscriptionStatus: string;
}

// ============================================
// SUBSCRIPTION PLANS
// ============================================

export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: 'free',
    name: 'Free',
    description: 'Get started with basic features',
    features: [
      '50 prompts per month',
      'Basic prompt builder',
      'Community templates',
      'Standard support',
    ],
    priceMonthly: 0,
    priceYearly: 0,
    stripePriceIdMonthly: '',
    stripePriceIdYearly: '',
    credits: 50,
  },
  {
    id: 'pro',
    name: 'Pro',
    description: 'Perfect for professionals',
    features: [
      '500 prompts per month',
      'Advanced prompt builder',
      'AI optimization',
      'Priority support',
      'API access',
      'Custom templates',
    ],
    priceMonthly: 19,
    priceYearly: 190,
    stripePriceIdMonthly: process.env.STRIPE_PRO_MONTHLY_PRICE_ID || 'price_pro_monthly',
    stripePriceIdYearly: process.env.STRIPE_PRO_YEARLY_PRICE_ID || 'price_pro_yearly',
    credits: 500,
    popular: true,
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    description: 'For teams and organizations',
    features: [
      'Unlimited prompts',
      'All Pro features',
      'Team collaboration',
      'Custom integrations',
      'Dedicated support',
      'SLA guarantee',
      'On-premise option',
    ],
    priceMonthly: 99,
    priceYearly: 990,
    stripePriceIdMonthly: process.env.STRIPE_ENTERPRISE_MONTHLY_PRICE_ID || 'price_enterprise_monthly',
    stripePriceIdYearly: process.env.STRIPE_ENTERPRISE_YEARLY_PRICE_ID || 'price_enterprise_yearly',
    credits: -1, // Unlimited
  },
];

// ============================================
// STRIPE SERVICE
// ============================================

class StripeService {
  
  /**
   * Helper to get subscription data from User preferences
   */
  private async getUserSubscriptionData(userId: string): Promise<UserSubscriptionData> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { preferences: true },
    });

    if (!user) {
      throw new Error('User not found');
    }

    const prefs = (user.preferences as any) || {};
    return {
      stripeCustomerId: prefs.stripeCustomerId,
      stripeSubscriptionId: prefs.stripeSubscriptionId,
      subscriptionPlan: prefs.subscriptionPlan || 'free',
      subscriptionStatus: prefs.subscriptionStatus || 'inactive',
    };
  }

  /**
   * Helper to save subscription data to User preferences
   */
  private async setUserSubscriptionData(userId: string, data: Partial<UserSubscriptionData>): Promise<void> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { preferences: true },
    });

    if (!user) return;

    const prefs = (user.preferences as any) || {};
    const newPrefs = {
      ...prefs,
      ...data,
    };

    await prisma.user.update({
      where: { id: userId },
      data: { preferences: newPrefs },
    });
  }

  /**
   * Create or get Stripe customer
   */
  async getOrCreateCustomer(userId: string, email: string, name?: string): Promise<string> {
    // Check if user already has a Stripe customer ID
    const userData = await this.getUserSubscriptionData(userId);

    if (userData.stripeCustomerId) {
      return userData.stripeCustomerId;
    }

    // Create new customer
    const customer = await stripe.customers.create({
      email,
      name,
      metadata: {
        userId,
      },
    });

    // Save customer ID
    await this.setUserSubscriptionData(userId, { stripeCustomerId: customer.id });

    logger.info('Created Stripe customer', { userId, customerId: customer.id });
    return customer.id;
  }

  /**
   * Create checkout session
   */
  async createCheckoutSession(params: CreateCheckoutParams): Promise<string> {
    const user = await prisma.user.findUnique({
      where: { id: params.userId },
      select: { email: true, firstName: true, lastName: true },
    });

    if (!user) {
      throw new Error('User not found');
    }

    const fullName = [user.firstName, user.lastName].filter(Boolean).join(' ') || undefined;
    const userData = await this.getUserSubscriptionData(params.userId);

    const customerId = userData.stripeCustomerId || await this.getOrCreateCustomer(
      params.userId,
      user.email,
      fullName
    );

    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      payment_method_types: ['card'],
      line_items: [
        {
          price: params.priceId,
          quantity: 1,
        },
      ],
      mode: 'subscription',
      success_url: params.successUrl,
      cancel_url: params.cancelUrl,
      metadata: {
        userId: params.userId,
        ...params.metadata,
      },
      subscription_data: {
        metadata: {
          userId: params.userId,
        },
      },
    });

    logger.info('Created checkout session', { 
      userId: params.userId, 
      sessionId: session.id 
    });

    return session.url!;
  }

  /**
   * Create customer portal session
   */
  async createPortalSession(params: CreatePortalParams): Promise<string> {
    const session = await stripe.billingPortal.sessions.create({
      customer: params.customerId,
      return_url: params.returnUrl,
    });

    return session.url;
  }

  /**
   * Cancel subscription
   */
  async cancelSubscription(subscriptionId: string): Promise<void> {
    await stripe.subscriptions.cancel(subscriptionId);
    logger.info('Cancelled subscription', { subscriptionId });
  }

  /**
   * Get subscription
   */
  async getSubscription(subscriptionId: string): Promise<Stripe.Subscription | null> {
    try {
      return await stripe.subscriptions.retrieve(subscriptionId);
    } catch (error) {
      logger.error('Failed to get subscription', { subscriptionId, error });
      return null;
    }
  }

  /**
   * Get user's active subscription
   */
  async getUserSubscription(userId: string): Promise<{
    subscription: Stripe.Subscription | null;
    plan: SubscriptionPlan;
  }> {
    const userData = await this.getUserSubscriptionData(userId);

    if (!userData.stripeSubscriptionId) {
      return {
        subscription: null,
        plan: SUBSCRIPTION_PLANS[0], // Free plan
      };
    }

    const subscription = await this.getSubscription(userData.stripeSubscriptionId);
    const planId = userData.subscriptionPlan || 'free';
    const plan = SUBSCRIPTION_PLANS.find(p => p.id === planId) || SUBSCRIPTION_PLANS[0];

    return { subscription, plan };
  }

  /**
   * Get available plans
   */
  getPlans(): SubscriptionPlan[] {
    return SUBSCRIPTION_PLANS;
  }

  /**
   * Handle webhook event
   */
  async handleWebhookEvent(event: Stripe.Event): Promise<void> {
    switch (event.type) {
      case 'checkout.session.completed':
        await this.handleCheckoutCompleted(event.data.object as Stripe.Checkout.Session);
        break;

      case 'customer.subscription.created':
      case 'customer.subscription.updated':
        await this.handleSubscriptionUpdated(event.data.object as Stripe.Subscription);
        break;

      case 'customer.subscription.deleted':
        await this.handleSubscriptionDeleted(event.data.object as Stripe.Subscription);
        break;

      case 'invoice.paid':
        await this.handleInvoicePaid(event.data.object as Stripe.Invoice);
        break;

      case 'invoice.payment_failed':
        await this.handlePaymentFailed(event.data.object as Stripe.Invoice);
        break;

      default:
        logger.debug('Unhandled webhook event', { type: event.type });
    }
  }

  /**
   * Handle checkout completed
   */
  private async handleCheckoutCompleted(session: Stripe.Checkout.Session): Promise<void> {
    const userId = session.metadata?.userId;
    if (!userId) {
      logger.error('No userId in checkout session metadata');
      return;
    }

    logger.info('Checkout completed', { userId, sessionId: session.id });
  }

  /**
   * Handle subscription updated
   */
  private async handleSubscriptionUpdated(subscription: Stripe.Subscription): Promise<void> {
    const userId = subscription.metadata?.userId;
    if (!userId) {
      logger.error('No userId in subscription metadata');
      return;
    }

    // Determine plan from price ID
    const priceId = subscription.items.data[0]?.price.id;
    let planId = 'free';

    for (const plan of SUBSCRIPTION_PLANS) {
      if (plan.stripePriceIdMonthly === priceId || plan.stripePriceIdYearly === priceId) {
        planId = plan.id;
        break;
      }
    }

    // Update user subscription in memory store
    await this.setUserSubscriptionData(userId, {
      stripeSubscriptionId: subscription.id,
      subscriptionPlan: planId,
      subscriptionStatus: subscription.status,
    });

    logger.info('Subscription updated', { 
      userId, 
      subscriptionId: subscription.id,
      planId,
      status: subscription.status,
    });
  }

  /**
   * Handle subscription deleted
   */
  private async handleSubscriptionDeleted(subscription: Stripe.Subscription): Promise<void> {
    const userId = subscription.metadata?.userId;
    if (!userId) {
      logger.error('No userId in subscription metadata');
      return;
    }

    // Downgrade to free plan
    await this.setUserSubscriptionData(userId, {
      stripeSubscriptionId: null,
      subscriptionPlan: 'free',
      subscriptionStatus: 'canceled',
    });

    logger.info('Subscription deleted', { userId, subscriptionId: subscription.id });
  }

  /**
   * Handle invoice paid
   */
  private async handleInvoicePaid(invoice: Stripe.Invoice): Promise<void> {
    const customerId = invoice.customer as string;
    
    // Find user by customer ID
    // We try to get the user ID from the subscription metadata if available
    let foundUserId: string | null = null;

    if (invoice.subscription) {
      try {
        const sub = typeof invoice.subscription === 'string' 
          ? await stripe.subscriptions.retrieve(invoice.subscription)
          : invoice.subscription as Stripe.Subscription;
          
        if (sub.metadata && sub.metadata.userId) {
          foundUserId = sub.metadata.userId;
        }
      } catch (e) {
        logger.warn('Could not retrieve subscription for invoice', { invoiceId: invoice.id });
      }
    }

    // Fallback: If we can't find via subscription, we might need to search the DB
    // But searching JSON fields is slow. For now, we rely on subscription metadata.
    // In a real app, we should have a 'stripeCustomerId' column on the User table.

    if (!foundUserId) {
      logger.error('No user found for customer invoice', { customerId, invoiceId: invoice.id });
      return;
    }

    const userData = await this.getUserSubscriptionData(foundUserId);
    
    // Get plan to add credits
    const plan = SUBSCRIPTION_PLANS.find(p => p.id === userData.subscriptionPlan);
    if (plan && plan.credits > 0) {
      await prisma.user.update({
        where: { id: foundUserId },
        data: {
          credits: { increment: plan.credits },
        },
      });

      // Record transaction
      await prisma.transaction.create({
        data: {
            userId: foundUserId,
            type: 'CREDIT',
            amount: plan.credits,
            reason: `Monthly credits for ${plan.name} plan`,
            balanceAfter: (await prisma.user.findUnique({where: {id: foundUserId}}))?.credits || 0,
            paymentId: invoice.id,
            paymentMethod: 'stripe',
            currency: invoice.currency || 'usd'
        }
      });

      logger.info('Added credits for invoice payment', { 
        userId: foundUserId, 
        credits: plan.credits,
      });
    }
  }

  /**
   * Handle payment failed
   */
  private async handlePaymentFailed(invoice: Stripe.Invoice): Promise<void> {
    // CustomerId available from invoice.customer if needed for logging
    
    // Find user by customer ID
    let foundUserId: string | null = null;

    if (invoice.subscription) {
      try {
        const sub = typeof invoice.subscription === 'string' 
          ? await stripe.subscriptions.retrieve(invoice.subscription)
          : invoice.subscription as Stripe.Subscription;
          
        if (sub.metadata && sub.metadata.userId) {
          foundUserId = sub.metadata.userId;
        }
      } catch (e) {
        // Ignore
      }
    }

    if (!foundUserId) {
      return;
    }

    logger.warn('Payment failed', { 
      userId: foundUserId, 
      invoiceId: invoice.id,
    });

    // Could send email notification here
  }

  /**
   * Verify webhook signature
   */
  verifyWebhookSignature(payload: string | Buffer, signature: string): Stripe.Event {
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
    
    if (!webhookSecret) {
      throw new Error('STRIPE_WEBHOOK_SECRET not configured');
    }

    return stripe.webhooks.constructEvent(payload, signature, webhookSecret);
  }

  /**
   * Check if user has active subscription
   */
  async hasActiveSubscription(userId: string): Promise<boolean> {
    const userData = await this.getUserSubscriptionData(userId);
    return userData.subscriptionStatus === 'active' && userData.subscriptionPlan !== 'free';
  }

  /**
   * Check user credits
   */
  async checkCredits(userId: string, required: number = 1): Promise<{
    hasCredits: boolean;
    remaining: number;
    isUnlimited: boolean;
  }> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { credits: true },
    });

    if (!user) {
      return { hasCredits: false, remaining: 0, isUnlimited: false };
    }

    const userData = await this.getUserSubscriptionData(userId);
    const plan = SUBSCRIPTION_PLANS.find(p => p.id === userData.subscriptionPlan);
    const isUnlimited = plan?.credits === -1;

    return {
      hasCredits: isUnlimited || user.credits >= required,
      remaining: user.credits,
      isUnlimited,
    };
  }

  /**
   * Deduct credits
   */
  async deductCredits(userId: string, amount: number = 1): Promise<boolean> {
    const { hasCredits, isUnlimited } = await this.checkCredits(userId, amount);

    if (!hasCredits) {
      return false;
    }

    if (isUnlimited) {
      return true;
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        credits: { decrement: amount },
      },
    });

    // Record transaction
    await prisma.transaction.create({
        data: {
            userId,
            type: 'DEBIT',
            amount: amount,
            reason: 'Usage',
            balanceAfter: updatedUser.credits
        }
    });

    return true;
  }
}

export const stripeService = new StripeService();
export default stripeService;
