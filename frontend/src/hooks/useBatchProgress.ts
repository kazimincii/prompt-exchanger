'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useWebSocket } from './useWebSocket';

export interface BatchJob {
  id: string;
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled';
  progress: number;
  total: number;
  completed: number;
  failed: number;
  results: BatchResult[];
  error?: string;
  startedAt?: string;
  completedAt?: string;
  estimatedTimeRemaining?: number;
}

export interface BatchResult {
  id: string;
  index: number;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  imageUrl?: string;
  error?: string;
  prompt?: string;
  metadata?: Record<string, any>;
}

interface UseBatchProgressOptions {
  onComplete?: (job: BatchJob) => void;
  onError?: (error: string) => void;
  onProgress?: (progress: number) => void;
  pollingInterval?: number;
}

export function useBatchProgress(
  batchId: string | null,
  options: UseBatchProgressOptions = {}
) {
  const {
    onComplete,
    onError,
    onProgress,
    pollingInterval = 2000,
  } = options;

  const [job, setJob] = useState<BatchJob | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pollingRef = useRef<NodeJS.Timeout | null>(null);
  const completedRef = useRef(false);

  // WebSocket connection for real-time updates
  const { 
    status,
    lastMessage,
    send: sendMessage,
  } = useWebSocket({
    url: batchId ? `${process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:3001'}/batch/${batchId}` : 'ws://localhost:3001',
    reconnect: true,
  });
  
  const wsConnected = status === 'connected';

  // Handle WebSocket messages
  useEffect(() => {
    if (!lastMessage) return;

    try {
      const data = typeof lastMessage === 'string' ? JSON.parse(lastMessage) : lastMessage;
      
      if (data.type === 'batch:progress') {
        setJob(prev => ({
          ...prev,
          ...data.payload,
        }));
        onProgress?.(data.payload.progress);
      }
      
      if (data.type === 'batch:complete') {
        setJob(data.payload);
        completedRef.current = true;
        onComplete?.(data.payload);
      }
      
      if (data.type === 'batch:error') {
        setError(data.payload.error);
        onError?.(data.payload.error);
      }
    } catch (e) {
      console.error('Failed to parse WebSocket message:', e);
    }
  }, [lastMessage, onComplete, onError, onProgress]);

  // Polling fallback when WebSocket is not connected
  const fetchProgress = useCallback(async () => {
    if (!batchId || completedRef.current) return;

    try {
      const response = await fetch(`/api/batch/${batchId}/progress`);
      if (!response.ok) throw new Error('Failed to fetch progress');
      
      const data = await response.json();
      setJob(data);
      onProgress?.(data.progress);

      if (data.status === 'completed') {
        completedRef.current = true;
        onComplete?.(data);
        if (pollingRef.current) {
          clearInterval(pollingRef.current);
        }
      }

      if (data.status === 'failed') {
        setError(data.error || 'Batch processing failed');
        onError?.(data.error || 'Batch processing failed');
        if (pollingRef.current) {
          clearInterval(pollingRef.current);
        }
      }
    } catch (e) {
      console.error('Failed to fetch batch progress:', e);
    }
  }, [batchId, onComplete, onError, onProgress]);

  // Start polling if WebSocket is not connected
  useEffect(() => {
    if (!batchId || wsConnected || completedRef.current) return;

    // Initial fetch
    fetchProgress();

    // Start polling
    pollingRef.current = setInterval(fetchProgress, pollingInterval);

    return () => {
      if (pollingRef.current) {
        clearInterval(pollingRef.current);
      }
    };
  }, [batchId, wsConnected, fetchProgress, pollingInterval]);

  // Reset when batchId changes
  useEffect(() => {
    if (batchId) {
      completedRef.current = false;
      setJob(null);
      setError(null);
    }
  }, [batchId]);

  // Cancel batch
  const cancelBatch = useCallback(async () => {
    if (!batchId) return;

    try {
      setIsLoading(true);
      const response = await fetch(`/api/batch/${batchId}/cancel`, {
        method: 'POST',
      });
      
      if (!response.ok) throw new Error('Failed to cancel batch');
      
      const data = await response.json();
      setJob(data);
      completedRef.current = true;
    } catch (e) {
      setError('Failed to cancel batch');
    } finally {
      setIsLoading(false);
    }
  }, [batchId]);

  // Retry failed items
  const retryFailed = useCallback(async () => {
    if (!batchId || !job?.results) return;

    const failedIds = job.results
      .filter(r => r.status === 'failed')
      .map(r => r.id);

    if (failedIds.length === 0) return;

    try {
      setIsLoading(true);
      completedRef.current = false;
      
      const response = await fetch(`/api/batch/${batchId}/retry`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ itemIds: failedIds }),
      });
      
      if (!response.ok) throw new Error('Failed to retry items');
      
      const data = await response.json();
      setJob(data);
    } catch (e) {
      setError('Failed to retry items');
    } finally {
      setIsLoading(false);
    }
  }, [batchId, job]);

  // Download results as ZIP
  const downloadZip = useCallback(async () => {
    if (!batchId || !job || job.status !== 'completed') return;

    try {
      setIsLoading(true);
      
      const response = await fetch(`/api/batch/${batchId}/download`);
      if (!response.ok) throw new Error('Failed to download');
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `batch-${batchId}.zip`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (e) {
      setError('Failed to download ZIP');
    } finally {
      setIsLoading(false);
    }
  }, [batchId, job]);

  return {
    job,
    isLoading,
    error,
    isConnected: wsConnected,
    progress: job?.progress || 0,
    status: job?.status || 'pending',
    results: job?.results || [],
    cancelBatch,
    retryFailed,
    downloadZip,
    estimatedTimeRemaining: job?.estimatedTimeRemaining,
  };
}

export default useBatchProgress;
