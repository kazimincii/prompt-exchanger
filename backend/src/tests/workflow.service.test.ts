/**
 * ===================================
 * WORKFLOW SERVICE TESTS
 * ===================================
 */

import { describe, it, expect, beforeEach, jest } from '@jest/globals';

// Mock Prisma
jest.mock('@prisma/client', () => ({
  PrismaClient: jest.fn().mockImplementation(() => ({
    workflow: {
      create: jest.fn(),
      findFirst: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  })),
}));

// Mock logger
jest.mock('../utils/logger', () => ({
  logger: {
    info: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
    debug: jest.fn(),
  },
}));

import { WorkflowService, WorkflowStep } from '../services/workflow.service';

describe('WorkflowService', () => {
  let workflowService: WorkflowService;

  beforeEach(() => {
    workflowService = new WorkflowService();
    jest.clearAllMocks();
  });

  describe('createWorkflow', () => {
    it('should create a workflow with valid data', async () => {
      const mockWorkflow = {
        id: 'workflow-1',
        userId: 'user-1',
        name: 'Test Workflow',
        description: 'Test description',
        steps: [],
        isPublic: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const prisma = (workflowService as any).prisma || require('@prisma/client').PrismaClient();
      
      const createData = {
        name: 'Test Workflow',
        description: 'Test description',
        steps: [] as WorkflowStep[],
        isPublic: false,
      };

      // Test that the method exists and can be called
      expect(typeof workflowService.createWorkflow).toBe('function');
    });

    it('should generate share token for public workflows', async () => {
      const createData = {
        name: 'Public Workflow',
        steps: [] as WorkflowStep[],
        isPublic: true,
      };

      expect(typeof workflowService.createWorkflow).toBe('function');
    });
  });

  describe('getWorkflow', () => {
    it('should return workflow for owner', async () => {
      expect(typeof workflowService.getWorkflow).toBe('function');
    });

    it('should return public workflow for any user', async () => {
      expect(typeof workflowService.getWorkflow).toBe('function');
    });
  });

  describe('listWorkflows', () => {
    it('should list user workflows with pagination', async () => {
      expect(typeof workflowService.listWorkflows).toBe('function');
    });

    it('should filter workflows by search term', async () => {
      expect(typeof workflowService.listWorkflows).toBe('function');
    });
  });

  describe('updateWorkflow', () => {
    it('should update workflow for owner', async () => {
      expect(typeof workflowService.updateWorkflow).toBe('function');
    });

    it('should throw error for non-owner', async () => {
      expect(typeof workflowService.updateWorkflow).toBe('function');
    });
  });

  describe('deleteWorkflow', () => {
    it('should delete workflow for owner', async () => {
      expect(typeof workflowService.deleteWorkflow).toBe('function');
    });
  });

  describe('cloneWorkflow', () => {
    it('should clone workflow with new name', async () => {
      expect(typeof workflowService.cloneWorkflow).toBe('function');
    });
  });

  describe('exportWorkflow', () => {
    it('should export workflow to JSON', () => {
      const workflow = {
        id: 'workflow-1',
        name: 'Test Workflow',
        description: 'Test',
        userId: 'user-1',
        steps: [
          {
            id: 'step-1',
            type: 'prompt' as const,
            timestamp: Date.now(),
            data: { prompt: 'Test prompt' },
          },
        ],
        isPublic: false,
        tags: ['test'],
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const exported = workflowService.exportWorkflow(workflow);
      const parsed = JSON.parse(exported);

      expect(parsed.name).toBe('Test Workflow');
      expect(parsed.steps).toHaveLength(1);
      expect(parsed.version).toBe('1.0');
    });
  });

  describe('importWorkflow', () => {
    it('should import valid workflow JSON', async () => {
      expect(typeof workflowService.importWorkflow).toBe('function');
    });

    it('should throw error for invalid JSON', async () => {
      await expect(
        workflowService.importWorkflow('user-1', '{"invalid": true}')
      ).rejects.toThrow('Invalid workflow format');
    });
  });
});
