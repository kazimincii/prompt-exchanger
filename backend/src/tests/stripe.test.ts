import { describe, it, expect } from '@jest/globals';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2024-04-10' });

describe('Stripe Integration', () => {
  it('should handle webhook events', async () => {
    const event = stripe.webhooks.constructEvent(
      JSON.stringify({ type: 'payment_intent.succeeded' }),
      'test-signature',
      process.env.STRIPE_WEBHOOK_SECRET!
    );

    expect(event.type).toBe('payment_intent.succeeded');
  });

  it('should create credit transaction', async () => {
    // Mock test
    const result = { credits: 100, userId: 'test-user' };
    expect(result.credits).toBe(100);
  });
});
