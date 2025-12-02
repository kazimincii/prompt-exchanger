import { Request, Response } from 'express';
import Stripe from 'stripe';
import { logger } from '../utils/logger';
import { prisma } from '../config/database';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2024-04-10' });

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;

export const handleStripeWebhook = async (req: Request, res: Response) => {
  const sig = req.headers['stripe-signature'] as string;

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
  } catch (err: any) {
    logger.error('Webhook signature verification failed', { error: err.message });
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Handle the event
  try {
    switch (event.type) {
      case 'payment_intent.succeeded':
        await handlePaymentSuccess(event.data.object as Stripe.PaymentIntent);
        break;

      case 'payment_intent.payment_failed':
        await handlePaymentFailed(event.data.object as Stripe.PaymentIntent);
        break;

      case 'customer.subscription.created':
      case 'customer.subscription.updated':
        await handleSubscriptionUpdate(event.data.object as Stripe.Subscription);
        break;

      case 'customer.subscription.deleted':
        await handleSubscriptionCanceled(event.data.object as Stripe.Subscription);
        break;

      case 'invoice.payment_succeeded':
        await handleInvoicePayment(event.data.object as Stripe.Invoice);
        break;

      default:
        logger.info('Unhandled webhook event type', { type: event.type });
    }

    res.json({ received: true });
  } catch (error: any) {
    logger.error('Webhook handler error', { error: error.message, eventType: event.type });
    res.status(500).json({ error: 'Webhook handler failed' });
  }
};

async function handlePaymentSuccess(paymentIntent: Stripe.PaymentIntent) {
  const { id, amount, metadata } = paymentIntent;

  logger.info('Payment succeeded', { paymentIntentId: id, amount });

  // Add credits to user account
  const userId = metadata.userId;
  const credits = parseInt(metadata.credits || '0');

  if (userId && credits > 0) {
    await prisma.user.update({
      where: { id: userId },
      data: {
        credits: { increment: credits },
      },
    });

    await prisma.creditTransaction.create({
      data: {
        userId,
        amount: credits,
        type: 'purchase',
        status: 'completed',
        stripePaymentIntentId: id,
        metadata: { amount: amount / 100 },
      },
    });

    logger.info('Credits added to user', { userId, credits });
  }
}

async function handlePaymentFailed(paymentIntent: Stripe.PaymentIntent) {
  const { id, metadata } = paymentIntent;

  logger.error('Payment failed', { paymentIntentId: id });

  const userId = metadata.userId;

  if (userId) {
    await prisma.creditTransaction.create({
      data: {
        userId,
        amount: 0,
        type: 'purchase',
        status: 'failed',
        stripePaymentIntentId: id,
      },
    });
  }
}

async function handleSubscriptionUpdate(subscription: Stripe.Subscription) {
  const { id, customer, status, items } = subscription;

  logger.info('Subscription updated', { subscriptionId: id, status });

  const userId = (subscription.metadata as any).userId;

  if (userId) {
    await prisma.subscription.upsert({
      where: { stripeSubscriptionId: id },
      update: {
        status,
        currentPeriodEnd: new Date(subscription.current_period_end * 1000),
      },
      create: {
        userId,
        stripeSubscriptionId: id,
        stripeCustomerId: customer as string,
        status,
        planId: items.data[0].price.id,
        currentPeriodEnd: new Date(subscription.current_period_end * 1000),
      },
    });
  }
}

async function handleSubscriptionCanceled(subscription: Stripe.Subscription) {
  const { id } = subscription;

  logger.info('Subscription canceled', { subscriptionId: id });

  await prisma.subscription.update({
    where: { stripeSubscriptionId: id },
    data: { status: 'canceled', canceledAt: new Date() },
  });
}

async function handleInvoicePayment(invoice: Stripe.Invoice) {
  const { id, subscription, amount_paid } = invoice;

  logger.info('Invoice payment succeeded', { invoiceId: id, amount: amount_paid });

  if (subscription) {
    // Record recurring payment
    await prisma.payment.create({
      data: {
        stripeInvoiceId: id,
        amount: amount_paid / 100,
        currency: invoice.currency,
        status: 'succeeded',
      },
    });
  }
}
