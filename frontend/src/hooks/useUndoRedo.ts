/**
 * ============================================
 * UNDO/REDO HOOK
 * ============================================
 * Provides undo/redo functionality for state management
 */

import { useState, useCallback, useRef } from 'react';

interface UseUndoRedoOptions<T> {
  maxHistorySize?: number;
  initialState: T;
  onStateChange?: (state: T) => void;
}

interface UseUndoRedoReturn<T> {
  state: T;
  setState: (newState: T | ((prev: T) => T)) => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  reset: (newInitialState?: T) => void;
  clearHistory: () => void;
}

export function useUndoRedo<T>({
  maxHistorySize = 50,
  initialState,
  onStateChange,
}: UseUndoRedoOptions<T>): UseUndoRedoReturn<T> {
  const [state, setInternalState] = useState<T>(initialState);
  const historyRef = useRef<T[]>([initialState]);
  const currentIndexRef = useRef(0);

  const setState = useCallback(
    (newState: T | ((prev: T) => T)) => {
      setInternalState((prevState) => {
        const nextState = typeof newState === 'function'
          ? (newState as (prev: T) => T)(prevState)
          : newState;

        // Don't add to history if state hasn't changed
        if (JSON.stringify(nextState) === JSON.stringify(prevState)) {
          return prevState;
        }

        // Remove any future states if we're not at the end
        if (currentIndexRef.current < historyRef.current.length - 1) {
          historyRef.current = historyRef.current.slice(0, currentIndexRef.current + 1);
        }

        // Add new state to history
        historyRef.current.push(nextState);
        currentIndexRef.current++;

        // Limit history size
        if (historyRef.current.length > maxHistorySize) {
          historyRef.current.shift();
          currentIndexRef.current--;
        }

        // Notify change
        if (onStateChange) {
          onStateChange(nextState);
        }

        return nextState;
      });
    },
    [maxHistorySize, onStateChange]
  );

  const undo = useCallback(() => {
    if (currentIndexRef.current > 0) {
      currentIndexRef.current--;
      const previousState = historyRef.current[currentIndexRef.current];
      setInternalState(previousState);

      if (onStateChange) {
        onStateChange(previousState);
      }
    }
  }, [onStateChange]);

  const redo = useCallback(() => {
    if (currentIndexRef.current < historyRef.current.length - 1) {
      currentIndexRef.current++;
      const nextState = historyRef.current[currentIndexRef.current];
      setInternalState(nextState);

      if (onStateChange) {
        onStateChange(nextState);
      }
    }
  }, [onStateChange]);

  const reset = useCallback((newInitialState?: T) => {
    const resetState = newInitialState ?? initialState;
    historyRef.current = [resetState];
    currentIndexRef.current = 0;
    setInternalState(resetState);

    if (onStateChange) {
      onStateChange(resetState);
    }
  }, [initialState, onStateChange]);

  const clearHistory = useCallback(() => {
    historyRef.current = [state];
    currentIndexRef.current = 0;
  }, [state]);

  const canUndo = currentIndexRef.current > 0;
  const canRedo = currentIndexRef.current < historyRef.current.length - 1;

  return {
    state,
    setState,
    undo,
    redo,
    canUndo,
    canRedo,
    reset,
    clearHistory,
  };
}
