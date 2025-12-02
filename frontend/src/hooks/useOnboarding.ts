/**
 * Onboarding Hook
 *
 * Manages onboarding tour state and user progress.
 *
 * @module hooks/useOnboarding
 */

import { useState, useEffect, useCallback } from 'react';

// ============================================
// TYPES
// ============================================

interface OnboardingState {
  hasSeenTour: boolean;
  completedSteps: string[];
  skippedAt?: number;
  completedAt?: number;
}

interface UseOnboardingReturn {
  isOpen: boolean;
  hasSeenTour: boolean;
  shouldShowTour: boolean;
  startTour: () => void;
  closeTour: () => void;
  completeTour: () => void;
  resetOnboarding: () => void;
}

// ============================================
// CONSTANTS
// ============================================

const STORAGE_KEY = 'promptcraft_onboarding';
const TOUR_COOLDOWN = 24 * 60 * 60 * 1000; // 24 hours

// ============================================
// HOOK
// ============================================

export function useOnboarding(): UseOnboardingReturn {
  const [isOpen, setIsOpen] = useState(false);
  const [onboardingState, setOnboardingState] = useState<OnboardingState>({
    hasSeenTour: false,
    completedSteps: [],
  });

  // ============================================
  // LOAD STATE FROM STORAGE
  // ============================================

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as OnboardingState;
        setOnboardingState(parsed);
      }
    } catch (error) {
      console.warn('Failed to load onboarding state:', error);
    }
  }, []);

  // ============================================
  // SAVE STATE TO STORAGE
  // ============================================

  const saveState = useCallback((newState: OnboardingState) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newState));
      setOnboardingState(newState);
    } catch (error) {
      console.warn('Failed to save onboarding state:', error);
    }
  }, []);

  // ============================================
  // COMPUTED VALUES
  // ============================================

  const shouldShowTour = (() => {
    // Never show if completed
    if (onboardingState.completedAt) return false;

    // Show if never seen
    if (!onboardingState.hasSeenTour) return true;

    // Show if skipped and cooldown period has passed
    if (onboardingState.skippedAt) {
      const timeSinceSkip = Date.now() - onboardingState.skippedAt;
      return timeSinceSkip > TOUR_COOLDOWN;
    }

    return false;
  })();

  // ============================================
  // HANDLERS
  // ============================================

  const startTour = useCallback(() => {
    setIsOpen(true);

    // Mark as seen
    if (!onboardingState.hasSeenTour) {
      saveState({
        ...onboardingState,
        hasSeenTour: true,
      });
    }
  }, [onboardingState, saveState]);

  const closeTour = useCallback(() => {
    setIsOpen(false);

    // Mark as skipped
    saveState({
      ...onboardingState,
      skippedAt: Date.now(),
    });
  }, [onboardingState, saveState]);

  const completeTour = useCallback(() => {
    setIsOpen(false);

    // Mark as completed
    saveState({
      ...onboardingState,
      completedAt: Date.now(),
    });
  }, [onboardingState, saveState]);

  const resetOnboarding = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setOnboardingState({
      hasSeenTour: false,
      completedSteps: [],
    });
  }, []);

  return {
    isOpen,
    hasSeenTour: onboardingState.hasSeenTour,
    shouldShowTour,
    startTour,
    closeTour,
    completeTour,
    resetOnboarding,
  };
}

export default useOnboarding;
