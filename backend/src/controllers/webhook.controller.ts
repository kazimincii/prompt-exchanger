/**
 * Webhook Controller
 * API endpoints for webhook management
 */

import { Request, Response } from 'express';
import { z } from 'zod';
import { webhookService, WEBHOOK_EVENTS } from '../services/webhook.service';
import { stripeService } from '../services/stripe.service';
import { logger } from '../utils/logger';

// Validation schemas
const createWebhookSchema = z.object({
  name: z.string().min(1).max(100),
  url: z.string().url(),
  events: z.array(z.enum([
    'job.completed',
    'job.failed',
    'batch.completed',
    'credit.low',
    'credit.added',
    'scheduled.run',
    'notification.created',
  ])).min(1),
  headers: z.record(z.string()).optional(),
  maxRetries: z.number().min(0).max(10).optional(),
});

const updateWebhookSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  url: z.string().url().optional(),
  events: z.array(z.enum([
    'job.completed',
    'job.failed',
    'batch.completed',
    'credit.low',
    'credit.added',
    'scheduled.run',
    'notification.created',
  ])).min(1).optional(),
  enabled: z.boolean().optional(),
  headers: z.record(z.string()).optional(),
  maxRetries: z.number().min(0).max(10).optional(),
});

/**
 * GET /api/webhooks
 * List all webhooks for user
 */
export async function listWebhooks(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.user?.id || 'anonymous';
    const webhooks = await webhookService.getWebhooks(userId);
    
    // Mask secrets
    const masked = webhooks.map(w => ({
      ...w,
      secret: w.secret ? `${w.secret.slice(0, 8)}...` : undefined,
    }));
    
    res.status(200).json({
      success: true,
      data: masked,
      count: webhooks.length,
    });
  } catch (error) {
    logger.error('Failed to list webhooks:', error);
    res.status(500).json({ error: 'Failed to list webhooks' });
  }
}

/**
 * GET /api/webhooks/:id
 * Get a single webhook
 */
export async function getWebhook(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const userId = req.user?.id || 'anonymous';
    
    const webhook = await webhookService.getWebhook(id, userId);
    
    if (!webhook) {
      res.status(404).json({ error: 'Webhook not found' });
      return;
    }
    
    res.status(200).json({
      success: true,
      data: {
        ...webhook,
        secret: webhook.secret ? `${webhook.secret.slice(0, 8)}...` : undefined,
      },
    });
  } catch (error) {
    logger.error('Failed to get webhook:', error);
    res.status(500).json({ error: 'Failed to get webhook' });
  }
}

/**
 * POST /api/webhooks
 * Create a new webhook
 */
export async function createWebhook(req: Request, res: Response): Promise<void> {
  try {
    const result = createWebhookSchema.safeParse(req.body);
    
    if (!result.success) {
      res.status(400).json({
        error: 'Validation failed',
        details: result.error.issues,
      });
      return;
    }
    
    const userId = req.user?.id || 'anonymous';
    const webhook = await webhookService.createWebhook(userId, result.data);
    
    res.status(201).json({
      success: true,
      data: webhook,
      message: 'Webhook created successfully',
    });
  } catch (error) {
    logger.error('Failed to create webhook:', error);
    res.status(500).json({ error: 'Failed to create webhook' });
  }
}

/**
 * PUT /api/webhooks/:id
 * Update a webhook
 */
export async function updateWebhook(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const result = updateWebhookSchema.safeParse(req.body);
    
    if (!result.success) {
      res.status(400).json({
        error: 'Validation failed',
        details: result.error.issues,
      });
      return;
    }
    
    const userId = req.user?.id || 'anonymous';
    const webhook = await webhookService.updateWebhook(id, userId, result.data);
    
    if (!webhook) {
      res.status(404).json({ error: 'Webhook not found' });
      return;
    }
    
    res.status(200).json({
      success: true,
      data: webhook,
      message: 'Webhook updated successfully',
    });
  } catch (error) {
    logger.error('Failed to update webhook:', error);
    res.status(500).json({ error: 'Failed to update webhook' });
  }
}

/**
 * DELETE /api/webhooks/:id
 * Delete a webhook
 */
export async function deleteWebhook(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const userId = req.user?.id || 'anonymous';
    
    const success = await webhookService.deleteWebhook(id, userId);
    
    if (!success) {
      res.status(404).json({ error: 'Webhook not found' });
      return;
    }
    
    res.status(200).json({
      success: true,
      message: 'Webhook deleted successfully',
    });
  } catch (error) {
    logger.error('Failed to delete webhook:', error);
    res.status(500).json({ error: 'Failed to delete webhook' });
  }
}

/**
 * POST /api/webhooks/:id/test
 * Test a webhook
 */
export async function testWebhook(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const userId = req.user?.id || 'anonymous';
    
    const result = await webhookService.testWebhook(id, userId);
    
    res.status(result.success ? 200 : 400).json({
      success: result.success,
      statusCode: result.statusCode,
      error: result.error,
      message: result.success ? 'Test delivery successful' : 'Test delivery failed',
    });
  } catch (error) {
    logger.error('Failed to test webhook:', error);
    res.status(500).json({ error: 'Failed to test webhook' });
  }
}

/**
 * POST /api/webhooks/:id/regenerate-secret
 * Regenerate webhook secret
 */
export async function regenerateSecret(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const userId = req.user?.id || 'anonymous';
    
    const newSecret = await webhookService.regenerateSecret(id, userId);
    
    if (!newSecret) {
      res.status(404).json({ error: 'Webhook not found' });
      return;
    }
    
    res.status(200).json({
      success: true,
      data: { secret: newSecret },
      message: 'Secret regenerated successfully',
    });
  } catch (error) {
    logger.error('Failed to regenerate secret:', error);
    res.status(500).json({ error: 'Failed to regenerate secret' });
  }
}

/**
 * GET /api/webhooks/:id/deliveries
 * Get webhook deliveries
 */
export async function getDeliveries(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const userId = req.user?.id || 'anonymous';
    const limit = parseInt(req.query.limit as string) || 50;
    
    const deliveries = await webhookService.getDeliveries(id, userId, limit);
    
    res.status(200).json({
      success: true,
      data: deliveries,
      count: deliveries.length,
    });
  } catch (error) {
    logger.error('Failed to get deliveries:', error);
    res.status(500).json({ error: 'Failed to get deliveries' });
  }
}

/**
 * POST /api/webhooks/deliveries/:deliveryId/retry
 * Retry a failed delivery
 */
export async function retryDelivery(req: Request, res: Response): Promise<void> {
  try {
    const { deliveryId } = req.params;
    const userId = req.user?.id || 'anonymous';
    
    const delivery = await webhookService.retryDelivery(deliveryId, userId);
    
    if (!delivery) {
      res.status(404).json({ error: 'Delivery not found or not retryable' });
      return;
    }
    
    res.status(200).json({
      success: true,
      data: delivery,
      message: 'Retry initiated',
    });
  } catch (error) {
    logger.error('Failed to retry delivery:', error);
    res.status(500).json({ error: 'Failed to retry delivery' });
  }
}

/**
 * GET /api/webhooks/events
 * List available webhook events
 */
export async function getEvents(_req: Request, res: Response): Promise<void> {
  res.status(200).json({
    success: true,
    data: WEBHOOK_EVENTS,
  });
}

/**
 * POST /api/webhooks/stripe
 * Handle Stripe webhook events
 */
export async function handleStripeWebhook(req: Request, res: Response): Promise<void> {
  const signature = req.headers['stripe-signature'] as string;

  if (!signature) {
    res.status(400).json({ error: 'Missing stripe-signature header' });
    return;
  }

  try {
    // Verify webhook signature
    const event = stripeService.verifyWebhookSignature(req.body, signature);

    logger.info('Received Stripe webhook', { 
      type: event.type, 
      id: event.id 
    });

    // Handle the event
    await stripeService.handleWebhookEvent(event);

    res.json({ received: true });
  } catch (error: any) {
    logger.error('Stripe webhook error', { error: error.message });
    res.status(400).json({ error: error.message });
  }
}
