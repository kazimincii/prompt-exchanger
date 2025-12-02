import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import * as promptHistoryController from '../controllers/promptHistory.controller';

const router = Router();

// ============================================
// PROMPT HISTORY & VERSIONING ROUTES
// ============================================

// Get all prompt groups for the user (paginated list of unique prompts)
router.get('/', authenticate, promptHistoryController.getPromptGroups);

// Get all versions for a specific prompt group
router.get('/group/:groupId', authenticate, promptHistoryController.getPromptVersions);

// Get a specific version of a prompt by its history ID
router.get('/:id', authenticate, promptHistoryController.getPromptHistoryById);

// Create a new prompt history entry (which can be a new prompt group or a new version of an existing one)
router.post('/', authenticate, promptHistoryController.createPromptHistory);

// Update the metadata (name, isMajor) of a specific version
router.put('/:id/meta', authenticate, promptHistoryController.updateVersionMeta);

// Delete a specific version of a prompt
router.delete('/:id', authenticate, promptHistoryController.deletePromptHistory);

// Delete an entire prompt group (all versions)
router.delete('/group/:groupId', authenticate, promptHistoryController.deletePromptGroup);

// Revert to a specific version (creates a new version based on the old one)
router.post('/:id/revert', authenticate, promptHistoryController.revertToVersion);


export default router;
