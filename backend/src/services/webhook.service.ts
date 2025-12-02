/**
 * Webhook Service
 * Kullanıcı webhook yönetimi ve tetikleme
 */

import { logger } from '../utils/logger';
import crypto from 'crypto';

export type WebhookEvent = 
  | 'job.completed'
  | 'job.failed'
  | 'batch.completed'
  | 'credit.low'
  | 'credit.added'
  | 'scheduled.run'
  | 'notification.created';

export interface WebhookConfig {
  id: string;
  name: string;
  url: string;
  secret?: string;
  events: WebhookEvent[];
  enabled: boolean;
  userId: string;
  headers?: Record<string, string>;
  retryCount: number;
  maxRetries: number;
  lastTriggered?: Date;
  lastStatus?: number;
  failureCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface WebhookPayload {
  id: string;
  event: WebhookEvent;
  timestamp: string;
  data: Record<string, unknown>;
}

export interface WebhookDelivery {
  id: string;
  webhookId: string;
  event: WebhookEvent;
  payload: WebhookPayload;
  status: 'pending' | 'success' | 'failed';
  statusCode?: number;
  responseBody?: string;
  attempts: number;
  createdAt: Date;
  completedAt?: Date;
  error?: string;
}

// In-memory store for webhooks (production: use database)
const webhooksStore = new Map<string, WebhookConfig>();
const deliveriesStore = new Map<string, WebhookDelivery>();

// Generate unique ID
function generateId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

// Generate webhook signature
export function generateSignature(payload: string, secret: string): string {
  return `sha256=${crypto.createHmac('sha256', secret).update(payload).digest('hex')}`;
}

// Verify webhook signature
export function verifySignature(payload: string, signature: string, secret: string): boolean {
  const expected = generateSignature(payload, secret);
  return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
}

// Create webhook
export async function createWebhook(
  userId: string,
  data: {
    name: string;
    url: string;
    events: WebhookEvent[];
    secret?: string;
    headers?: Record<string, string>;
    maxRetries?: number;
  }
): Promise<WebhookConfig> {
  const now = new Date();
  
  const webhook: WebhookConfig = {
    id: generateId('wh'),
    name: data.name,
    url: data.url,
    secret: data.secret || crypto.randomBytes(32).toString('hex'),
    events: data.events,
    enabled: true,
    userId,
    headers: data.headers,
    retryCount: 0,
    maxRetries: data.maxRetries || 3,
    failureCount: 0,
    createdAt: now,
    updatedAt: now,
  };
  
  webhooksStore.set(webhook.id, webhook);
  logger.info(`Webhook created: ${webhook.id}`, { userId, events: data.events });
  
  return webhook;
}

// Update webhook
export async function updateWebhook(
  id: string,
  userId: string,
  updates: Partial<Pick<WebhookConfig, 'name' | 'url' | 'events' | 'enabled' | 'headers' | 'maxRetries'>>
): Promise<WebhookConfig | null> {
  const webhook = webhooksStore.get(id);
  
  if (!webhook || webhook.userId !== userId) {
    return null;
  }
  
  const updated: WebhookConfig = {
    ...webhook,
    ...updates,
    updatedAt: new Date(),
  };
  
  webhooksStore.set(id, updated);
  logger.info(`Webhook updated: ${id}`);
  
  return updated;
}

// Delete webhook
export async function deleteWebhook(id: string, userId: string): Promise<boolean> {
  const webhook = webhooksStore.get(id);
  
  if (!webhook || webhook.userId !== userId) {
    return false;
  }
  
  webhooksStore.delete(id);
  logger.info(`Webhook deleted: ${id}`);
  
  return true;
}

// Get webhooks for user
export async function getWebhooks(userId: string): Promise<WebhookConfig[]> {
  return Array.from(webhooksStore.values()).filter(w => w.userId === userId);
}

// Get single webhook
export async function getWebhook(id: string, userId: string): Promise<WebhookConfig | null> {
  const webhook = webhooksStore.get(id);
  
  if (!webhook || webhook.userId !== userId) {
    return null;
  }
  
  return webhook;
}

// Regenerate webhook secret
export async function regenerateSecret(id: string, userId: string): Promise<string | null> {
  const webhook = webhooksStore.get(id);
  
  if (!webhook || webhook.userId !== userId) {
    return null;
  }
  
  const newSecret = crypto.randomBytes(32).toString('hex');
  webhook.secret = newSecret;
  webhook.updatedAt = new Date();
  
  webhooksStore.set(id, webhook);
  logger.info(`Webhook secret regenerated: ${id}`);
  
  return newSecret;
}

// Trigger webhooks for an event
export async function triggerWebhooks(
  userId: string,
  event: WebhookEvent,
  data: Record<string, unknown>
): Promise<void> {
  const userWebhooks = Array.from(webhooksStore.values()).filter(
    w => w.userId === userId && w.enabled && w.events.includes(event)
  );
  
  for (const webhook of userWebhooks) {
    await deliverWebhook(webhook, event, data);
  }
}

// Deliver webhook
async function deliverWebhook(
  webhook: WebhookConfig,
  event: WebhookEvent,
  data: Record<string, unknown>
): Promise<WebhookDelivery> {
  const deliveryId = generateId('del');
  const now = new Date();
  
  const payload: WebhookPayload = {
    id: deliveryId,
    event,
    timestamp: now.toISOString(),
    data,
  };
  
  const delivery: WebhookDelivery = {
    id: deliveryId,
    webhookId: webhook.id,
    event,
    payload,
    status: 'pending',
    attempts: 0,
    createdAt: now,
  };
  
  deliveriesStore.set(deliveryId, delivery);
  
  // Attempt delivery
  const success = await attemptDelivery(webhook, delivery);
  
  // Update webhook status
  webhook.lastTriggered = now;
  webhook.lastStatus = delivery.statusCode;
  
  if (!success) {
    webhook.failureCount++;
    
    // Disable webhook after too many failures
    if (webhook.failureCount >= 10) {
      webhook.enabled = false;
      logger.warn(`Webhook disabled due to failures: ${webhook.id}`);
    }
  } else {
    webhook.failureCount = 0;
  }
  
  webhook.updatedAt = now;
  webhooksStore.set(webhook.id, webhook);
  
  return delivery;
}

// Attempt to deliver webhook
async function attemptDelivery(
  webhook: WebhookConfig,
  delivery: WebhookDelivery
): Promise<boolean> {
  const payloadString = JSON.stringify(delivery.payload);
  
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-Webhook-Event': delivery.event,
    'X-Webhook-Delivery': delivery.id,
    'X-Webhook-Timestamp': delivery.payload.timestamp,
    ...webhook.headers,
  };
  
  // Add signature if secret exists
  if (webhook.secret) {
    headers['X-Webhook-Signature'] = generateSignature(payloadString, webhook.secret);
  }
  
  let attempt = 0;
  const maxAttempts = webhook.maxRetries + 1;
  
  while (attempt < maxAttempts) {
    attempt++;
    delivery.attempts = attempt;
    
    try {
      const response = await fetch(webhook.url, {
        method: 'POST',
        headers,
        body: payloadString,
        signal: AbortSignal.timeout(30000), // 30 second timeout
      });
      
      delivery.statusCode = response.status;
      
      try {
        delivery.responseBody = await response.text();
      } catch {
        delivery.responseBody = '';
      }
      
      if (response.ok) {
        delivery.status = 'success';
        delivery.completedAt = new Date();
        deliveriesStore.set(delivery.id, delivery);
        
        logger.info(`Webhook delivered: ${webhook.id}`, {
          deliveryId: delivery.id,
          status: response.status,
          attempts: attempt,
        });
        
        return true;
      }
      
      logger.warn(`Webhook delivery failed: ${webhook.id}`, {
        deliveryId: delivery.id,
        status: response.status,
        attempt,
      });
    } catch (error) {
      delivery.error = error instanceof Error ? error.message : 'Unknown error';
      
      logger.error(`Webhook delivery error: ${webhook.id}`, {
        deliveryId: delivery.id,
        error: delivery.error,
        attempt,
      });
    }
    
    // Exponential backoff before retry
    if (attempt < maxAttempts) {
      await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 1000));
    }
  }
  
  // Mark as failed after all attempts
  delivery.status = 'failed';
  delivery.completedAt = new Date();
  deliveriesStore.set(delivery.id, delivery);
  
  return false;
}

// Get webhook deliveries
export async function getDeliveries(
  webhookId: string,
  userId: string,
  limit = 50
): Promise<WebhookDelivery[]> {
  const webhook = webhooksStore.get(webhookId);
  
  if (!webhook || webhook.userId !== userId) {
    return [];
  }
  
  return Array.from(deliveriesStore.values())
    .filter(d => d.webhookId === webhookId)
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .slice(0, limit);
}

// Retry a failed delivery
export async function retryDelivery(
  deliveryId: string,
  userId: string
): Promise<WebhookDelivery | null> {
  const delivery = deliveriesStore.get(deliveryId);
  
  if (!delivery || delivery.status !== 'failed') {
    return null;
  }
  
  const webhook = webhooksStore.get(delivery.webhookId);
  
  if (!webhook || webhook.userId !== userId) {
    return null;
  }
  
  // Reset delivery status
  delivery.status = 'pending';
  delivery.attempts = 0;
  delivery.error = undefined;
  delivery.completedAt = undefined;
  
  // Attempt delivery again
  await attemptDelivery(webhook, delivery);
  
  return deliveriesStore.get(deliveryId) || null;
}

// Test webhook
export async function testWebhook(
  id: string,
  userId: string
): Promise<{ success: boolean; statusCode?: number; error?: string }> {
  const webhook = webhooksStore.get(id);
  
  if (!webhook || webhook.userId !== userId) {
    return { success: false, error: 'Webhook not found' };
  }
  
  const testData = {
    test: true,
    message: 'This is a test webhook delivery',
    timestamp: new Date().toISOString(),
  };
  
  const delivery = await deliverWebhook(webhook, 'notification.created', testData);
  
  return {
    success: delivery.status === 'success',
    statusCode: delivery.statusCode,
    error: delivery.error,
  };
}

// Available events for documentation
export const WEBHOOK_EVENTS: { event: WebhookEvent; description: string }[] = [
  { event: 'job.completed', description: 'Görsel/video üretimi tamamlandığında' },
  { event: 'job.failed', description: 'Görsel/video üretimi başarısız olduğunda' },
  { event: 'batch.completed', description: 'Toplu üretim tamamlandığında' },
  { event: 'credit.low', description: 'Kredi düşük seviyeye düştüğünde' },
  { event: 'credit.added', description: 'Kredi eklendiğinde' },
  { event: 'scheduled.run', description: 'Zamanlı görev çalıştığında' },
  { event: 'notification.created', description: 'Yeni bildirim oluştuğunda' },
];

// Export service
export const webhookService = {
  createWebhook,
  updateWebhook,
  deleteWebhook,
  getWebhooks,
  getWebhook,
  regenerateSecret,
  triggerWebhooks,
  getDeliveries,
  retryDelivery,
  testWebhook,
  generateSignature,
  verifySignature,
  WEBHOOK_EVENTS,
};
