/**
 * Webhook Routes
 * API routes for webhook management
 */

import { Router } from 'express';
import {
  listWebhooks,
  getWebhook,
  createWebhook,
  updateWebhook,
  deleteWebhook,
  testWebhook,
  regenerateSecret,
  getDeliveries,
  retryDelivery,
  getEvents,
} from '../controllers/webhook.controller';

const router = Router();

// Available events
router.get('/events', getEvents);

// Webhook CRUD
router.get('/', listWebhooks);
router.get('/:id', getWebhook);
router.post('/', createWebhook);
router.put('/:id', updateWebhook);
router.delete('/:id', deleteWebhook);

// Webhook actions
router.post('/:id/test', testWebhook);
router.post('/:id/regenerate-secret', regenerateSecret);

// Deliveries
router.get('/:id/deliveries', getDeliveries);
router.post('/deliveries/:deliveryId/retry', retryDelivery);

export default router;
