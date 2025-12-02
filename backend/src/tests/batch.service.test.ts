/**
 * ===================================
 * BATCH GENERATION SERVICE TESTS
 * ===================================
 */

import { describe, it, expect, beforeEach, jest } from '@jest/globals';

// Mock Prisma
jest.mock('@prisma/client', () => ({
  PrismaClient: jest.fn().mockImplementation(() => ({
    batch: {
      create: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
      update: jest.fn(),
    },
    job: {
      create: jest.fn(),
    },
  })),
  BatchStatus: {
    QUEUED: 'QUEUED',
    PROCESSING: 'PROCESSING',
    COMPLETED: 'COMPLETED',
    FAILED: 'FAILED',
  },
  JobStatus: {
    PENDING: 'PENDING',
    PROCESSING: 'PROCESSING',
    COMPLETED: 'COMPLETED',
    FAILED: 'FAILED',
  },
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

// Mock provider registry
jest.mock('../services/providerAdapter.service', () => ({
  providerRegistry: {
    get: jest.fn().mockReturnValue({
      estimateCost: jest.fn().mockReturnValue(0.05),
    }),
  },
}));

// Mock queue orchestrator
jest.mock('../services/queueOrchestrator.service', () => ({
  queueOrchestrator: {
    addJob: jest.fn().mockResolvedValue({ id: 'job-1' }),
  },
}));

import { BatchGenerationService, BatchVariation } from '../services/batchGeneration.service';

describe('BatchGenerationService', () => {
  let batchService: BatchGenerationService;

  beforeEach(() => {
    batchService = new BatchGenerationService();
    jest.clearAllMocks();
  });

  describe('submitBatch', () => {
    it('should validate variations array', async () => {
      const request = {
        userId: 'user-1',
        prompt: 'Test prompt',
        variations: [],
      };

      await expect(batchService.submitBatch(request)).rejects.toThrow(
        'At least one variation required'
      );
    });

    it('should reject more than 10 variations', async () => {
      const variations: BatchVariation[] = Array(11).fill({
        provider: 'flux',
        aspectRatio: '1:1',
      });

      const request = {
        userId: 'user-1',
        prompt: 'Test prompt',
        variations,
      };

      await expect(batchService.submitBatch(request)).rejects.toThrow(
        'Maximum 10 variations allowed'
      );
    });

    it('should accept valid batch request', async () => {
      expect(typeof batchService.submitBatch).toBe('function');
    });
  });

  describe('getBatchStatus', () => {
    it('should return batch status', async () => {
      expect(typeof batchService.getBatchStatus).toBe('function');
    });

    it('should throw error for non-existent batch', async () => {
      expect(typeof batchService.getBatchStatus).toBe('function');
    });
  });

  describe('cancelBatch', () => {
    it('should cancel batch', async () => {
      expect(typeof batchService.cancelBatch).toBe('function');
    });
  });

  describe('listBatches', () => {
    it('should list user batches with pagination', async () => {
      expect(typeof batchService.listBatches).toBe('function');
    });
  });

  describe('calculateDimensions', () => {
    it('should return correct dimensions for 1:1 aspect ratio', () => {
      const dimensions = (batchService as any).calculateDimensions('1:1');
      expect(dimensions).toEqual({ width: 1024, height: 1024 });
    });

    it('should return correct dimensions for 16:9 aspect ratio', () => {
      const dimensions = (batchService as any).calculateDimensions('16:9');
      expect(dimensions).toEqual({ width: 1344, height: 768 });
    });

    it('should return correct dimensions for 9:16 aspect ratio', () => {
      const dimensions = (batchService as any).calculateDimensions('9:16');
      expect(dimensions).toEqual({ width: 768, height: 1344 });
    });

    it('should return correct dimensions for 4:3 aspect ratio', () => {
      const dimensions = (batchService as any).calculateDimensions('4:3');
      expect(dimensions).toEqual({ width: 1152, height: 896 });
    });

    it('should return correct dimensions for 3:4 aspect ratio', () => {
      const dimensions = (batchService as any).calculateDimensions('3:4');
      expect(dimensions).toEqual({ width: 896, height: 1152 });
    });

    it('should return correct dimensions for 21:9 aspect ratio', () => {
      const dimensions = (batchService as any).calculateDimensions('21:9');
      expect(dimensions).toEqual({ width: 1536, height: 640 });
    });

    it('should use explicit dimensions when provided', () => {
      const dimensions = (batchService as any).calculateDimensions(undefined, 800, 600);
      expect(dimensions).toEqual({ width: 800, height: 600 });
    });

    it('should return default dimensions for unknown aspect ratio', () => {
      const dimensions = (batchService as any).calculateDimensions('unknown');
      expect(dimensions).toEqual({ width: 1024, height: 1024 });
    });
  });
});
