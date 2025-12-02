/**
 * ============================================
 * OPTIMISTIC UPDATE HOOK
 * ============================================
 * Handle optimistic UI updates with rollback on error
 */

import { useState, useCallback } from 'react';
import { useToast } from '@/components/ui/use-toast';

interface UseOptimisticUpdateOptions<T> {
  onSuccess?: (data: T) => void;
  onError?: (error: Error) => void;
  errorMessage?: string;
}

export function useOptimisticUpdate<T, TPayload = unknown>({
  onSuccess,
  onError,
  errorMessage = 'Operation failed. Changes have been rolled back.',
}: UseOptimisticUpdateOptions<T> = {}) {
  const { toast } = useToast();
  const [isUpdating, setIsUpdating] = useState(false);

  const execute = useCallback(
    async (
      optimisticUpdate: () => void,
      mutation: (payload?: TPayload) => Promise<T>,
      rollback: () => void,
      payload?: TPayload
    ) => {
      setIsUpdating(true);

      // Apply optimistic update immediately
      optimisticUpdate();

      try {
        // Perform actual mutation
        const result = await mutation(payload);

        // Success callback
        if (onSuccess) {
          onSuccess(result);
        }

        return result;
      } catch (error) {
        // Rollback on error
        rollback();

        // Show error toast
        toast({
          title: 'Error',
          description: errorMessage,
          variant: 'error',
        });

        // Error callback
        if (onError) {
          onError(error as Error);
        }

        throw error;
      } finally {
        setIsUpdating(false);
      }
    },
    [onSuccess, onError, errorMessage, toast]
  );

  return {
    execute,
    isUpdating,
  };
}
