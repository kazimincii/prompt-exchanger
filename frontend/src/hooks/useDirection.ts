'use client';

import { useState, useEffect, useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage';

export type Direction = 'ltr' | 'rtl';

// RTL languages
const RTL_LANGUAGES = ['ar', 'he', 'fa', 'ur', 'ps', 'sd', 'yi'];

export function useDirection() {
  const [direction, setDirectionStorage] = useLocalStorage<Direction>('direction', 'ltr');
  const [locale, setLocale] = useState<string>('tr');

  // Detect direction from locale
  const getDirectionFromLocale = useCallback((loc: string): Direction => {
    const langCode = loc.split('-')[0].toLowerCase();
    return RTL_LANGUAGES.includes(langCode) ? 'rtl' : 'ltr';
  }, []);

  // Apply direction to document
  const applyDirection = useCallback((dir: Direction) => {
    if (typeof document === 'undefined') return;

    document.documentElement.dir = dir;
    document.documentElement.setAttribute('dir', dir);

    // Update body class for styling
    document.body.classList.remove('ltr', 'rtl');
    document.body.classList.add(dir);
  }, []);

  // Set direction manually
  const setDirection = useCallback(
    (dir: Direction) => {
      setDirectionStorage(dir);
      applyDirection(dir);
    },
    [setDirectionStorage, applyDirection]
  );

  // Set direction from locale
  const setDirectionFromLocale = useCallback(
    (loc: string) => {
      setLocale(loc);
      const dir = getDirectionFromLocale(loc);
      setDirection(dir);
    },
    [getDirectionFromLocale, setDirection]
  );

  // Toggle direction
  const toggleDirection = useCallback(() => {
    const newDir = direction === 'ltr' ? 'rtl' : 'ltr';
    setDirection(newDir);
  }, [direction, setDirection]);

  // Initialize on mount
  useEffect(() => {
    applyDirection(direction);
  }, [direction, applyDirection]);

  return {
    direction,
    locale,
    isRTL: direction === 'rtl',
    setDirection,
    setDirectionFromLocale,
    toggleDirection,
  };
}

export default useDirection;
