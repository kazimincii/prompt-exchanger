/**
 * ===================================
 * THEME CONTEXT PROVIDER
 * ===================================
 * Provides theme management and switching
 */

'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  ThemeMode,
  ThemeColors,
  themes,
  generateCSSVariables,
  getSystemTheme,
} from './theme.config';

interface ThemeContextValue {
  theme: Exclude<ThemeMode, 'auto'>;
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
  colors: ThemeColors;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

const THEME_STORAGE_KEY = 'flux-ai-theme';

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [themeMode, setThemeModeState] = useState<ThemeMode>('auto');
  const [theme, setTheme] = useState<Exclude<ThemeMode, 'auto'>>('light');
  const [mounted, setMounted] = useState(false);

  // Apply CSS variables to document
  const applyCSSVariables = (colors: ThemeColors) => {
    const variables = generateCSSVariables(colors);

    Object.entries(variables).forEach(([key, value]) => {
      document.documentElement.style.setProperty(key, value);
    });
  };

  // Resolve actual theme from themeMode
  const resolveTheme = (mode: ThemeMode): Exclude<ThemeMode, 'auto'> => {
    if (mode === 'auto') {
      return getSystemTheme();
    }
    return mode;
  };

  // Update theme
  const updateTheme = (mode: ThemeMode) => {
    const resolvedTheme = resolveTheme(mode);
    setTheme(resolvedTheme);
    applyCSSVariables(themes[resolvedTheme]);

    // Update data-theme attribute for Tailwind dark mode
    document.documentElement.setAttribute('data-theme', resolvedTheme);

    // Update class for traditional dark mode
    if (resolvedTheme === 'dark' || resolvedTheme === 'neon') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  // Initialize theme
  useEffect(() => {
    // Load from localStorage
    const storedMode = localStorage.getItem(THEME_STORAGE_KEY) as ThemeMode;
    const initialMode = storedMode || 'auto';

    setThemeModeState(initialMode);
    updateTheme(initialMode);
    setMounted(true);

    // Listen for system theme changes
    if (initialMode === 'auto') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

      const handleChange = () => {
        if (themeMode === 'auto') {
          updateTheme('auto');
        }
      };

      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    }
  }, []);

  // Handle theme mode changes
  const setThemeMode = (mode: ThemeMode) => {
    setThemeModeState(mode);
    localStorage.setItem(THEME_STORAGE_KEY, mode);
    updateTheme(mode);
  };

  // Don't render children until mounted to avoid hydration mismatch
  if (!mounted) {
    return null;
  }

  return (
    <ThemeContext.Provider
      value={{
        theme,
        themeMode,
        setThemeMode,
        colors: themes[theme],
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
}
