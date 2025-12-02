/**
 * ============================================
 * AUTO-SAVE HOOK
 * ============================================
 * Automatically saves data to localStorage with debouncing
 */

import { useEffect, useRef, useCallback } from 'react';
import { useToast } from '@/components/ui/use-toast';

interface AutoSaveOptions<T> {
  key: string;
  data: T;
  debounceMs?: number;
  enabled?: boolean;
  onSave?: (data: T) => void | Promise<void>;
  onError?: (error: Error) => void;
}

export function useAutoSave<T>({
  key,
  data,
  debounceMs = 1000,
  enabled = true,
  onSave,
  onError,
}: AutoSaveOptions<T>) {
  const { toast } = useToast();
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastSavedRef = useRef<string | undefined>(undefined);
  const isMountedRef = useRef<boolean>(false);

  const saveData = useCallback(async () => {
    try {
      const serialized = JSON.stringify(data);

      // Only save if data has changed
      if (serialized === lastSavedRef.current) {
        return;
      }

      // Save to localStorage
      localStorage.setItem(key, serialized);
      lastSavedRef.current = serialized;

      // Call custom save handler
      if (onSave) {
        await onSave(data);
      }

      console.log(`[Auto-save] Saved to ${key}`);
    } catch (error) {
      console.error('[Auto-save] Failed:', error);
      if (onError) {
        onError(error as Error);
      } else {
        toast({
          title: 'Auto-save failed',
          description: 'Failed to save your work. Please try manually.',
          variant: 'error',
        });
      }
    }
  }, [data, key, onSave, onError, toast]);

  // Debounced auto-save effect
  useEffect(() => {
    if (!enabled || !isMountedRef.current) {
      isMountedRef.current = true;
      return;
    }

    // Clear existing timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    // Schedule new save
    timeoutRef.current = setTimeout(() => {
      saveData();
    }, debounceMs);

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [data, enabled, debounceMs, saveData]);

  // Manual save function
  const saveNow = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    return saveData();
  }, [saveData]);

  // Load saved data
  const loadSaved = useCallback((): T | null => {
    try {
      const saved = localStorage.getItem(key);
      if (!saved) return null;

      const parsed = JSON.parse(saved);
      lastSavedRef.current = saved;
      return parsed;
    } catch (error) {
      console.error('[Auto-save] Failed to load:', error);
      return null;
    }
  }, [key]);

  // Clear saved data
  const clearSaved = useCallback(() => {
    localStorage.removeItem(key);
    lastSavedRef.current = undefined;
  }, [key]);

  return {
    saveNow,
    loadSaved,
    clearSaved,
  };
}
