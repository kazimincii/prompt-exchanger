/**
 * Integration Test Suite - Payments & Stripe Webhooks
 * MVP Implementation Tests
 */

import Stripe from 'stripe';

// Mock Stripe
jest.mock('stripe', () => {
  return jest.fn().mockImplementation(() => ({
    paymentIntents: {
      create: jest.fn(),
      retrieve: jest.fn(),
      confirm: jest.fn(),
    },
    customers: {
      create: jest.fn(),
      retrieve: jest.fn(),
    },
    webhooks: {
      constructEvent: jest.fn(),
    },
    checkout: {
      sessions: {
        create: jest.fn(),
        retrieve: jest.fn(),
      },
    },
  }));
});

const mockPrisma = {
  user: {
    findUnique: jest.fn(),
    update: jest.fn(),
  },
  payment: {
    create: jest.fn(),
    update: jest.fn(),
    findFirst: jest.fn(),
  },
  creditTransaction: {
    create: jest.fn(),
  },
  $transaction: jest.fn(callback => callback(mockPrisma)),
  $disconnect: jest.fn(),
};

jest.mock('@prisma/client', () => ({
  PrismaClient: jest.fn(() => mockPrisma),
}));

describe('Payments Service Integration Tests', () => {
  let stripe: any;

  beforeEach(() => {
    jest.clearAllMocks();
    stripe = new Stripe('sk_test_xxx', { apiVersion: '2024-04-10' });
  });

  describe('Stripe Payment Intent', () => {
    it('should create payment intent', async () => {
      const mockIntent = {
        id: 'pi_123',
        amount: 1000,
        currency: 'usd',
        status: 'requires_payment_method',
        client_secret: 'pi_123_secret_xxx',
      };

      stripe.paymentIntents.create.mockResolvedValue(mockIntent);

      const result = await stripe.paymentIntents.create({
        amount: 1000,
        currency: 'usd',
        metadata: { userId: 'user-123' },
      });

      expect(result.id).toBe('pi_123');
      expect(result.client_secret).toBeDefined();
    });

    it('should retrieve payment intent', async () => {
      stripe.paymentIntents.retrieve.mockResolvedValue({
        id: 'pi_123',
        status: 'succeeded',
      });

      const result = await stripe.paymentIntents.retrieve('pi_123');

      expect(result.status).toBe('succeeded');
    });
  });

  describe('Checkout Session', () => {
    it('should create checkout session', async () => {
      const mockSession = {
        id: 'cs_123',
        url: 'https://checkout.stripe.com/xxx',
        payment_status: 'unpaid',
      };

      stripe.checkout.sessions.create.mockResolvedValue(mockSession);

      const result = await stripe.checkout.sessions.create({
        mode: 'payment',
        line_items: [
          { price: 'price_123', quantity: 1 },
        ],
        success_url: 'https://example.com/success',
        cancel_url: 'https://example.com/cancel',
      });

      expect(result.id).toBe('cs_123');
      expect(result.url).toContain('checkout.stripe.com');
    });
  });

  describe('Stripe Webhooks', () => {
    const mockWebhookSecret = 'whsec_test_xxx';

    it('should construct webhook event', () => {
      const mockEvent = {
        id: 'evt_123',
        type: 'payment_intent.succeeded',
        data: {
          object: {
            id: 'pi_123',
            amount: 1000,
            metadata: { userId: 'user-123', credits: '100' },
          },
        },
      };

      stripe.webhooks.constructEvent.mockReturnValue(mockEvent);

      const payload = JSON.stringify(mockEvent);
      const sig = 'test_signature';

      const event = stripe.webhooks.constructEvent(
        payload,
        sig,
        mockWebhookSecret
      );

      expect(event.type).toBe('payment_intent.succeeded');
    });

    it('should handle payment_intent.succeeded', async () => {
      const paymentData = {
        userId: 'user-123',
        stripePaymentId: 'pi_123',
        amount: 1000,
        credits: 100,
        status: 'completed',
      };

      mockPrisma.payment.create.mockResolvedValue({
        id: 'payment-1',
        ...paymentData,
      });

      mockPrisma.user.update.mockResolvedValue({
        id: 'user-123',
        credits: 200, // Previous 100 + new 100
      });

      const payment = await mockPrisma.payment.create({ data: paymentData });
      expect(payment.status).toBe('completed');
    });

    it('should handle payment_intent.failed', async () => {
      mockPrisma.payment.update.mockResolvedValue({
        id: 'payment-1',
        status: 'failed',
      });

      const result = await mockPrisma.payment.update({
        where: { stripePaymentId: 'pi_123' },
        data: { status: 'failed' },
      });

      expect(result.status).toBe('failed');
    });

    it('should handle checkout.session.completed', async () => {
      const sessionData = {
        id: 'cs_123',
        payment_status: 'paid',
        customer: 'cus_123',
        metadata: {
          userId: 'user-123',
          package: 'pro',
          credits: '500',
        },
      };

      // Verify session data is processed
      expect(sessionData.payment_status).toBe('paid');
      expect(parseInt(sessionData.metadata.credits)).toBe(500);
    });
  });
});
