/**
 * ===================================
 * THEME CONFIGURATION
 * ===================================
 * Light, Dark, and Neon theme definitions
 */

export type ThemeMode = 'light' | 'dark' | 'neon' | 'auto';

export interface ThemeColors {
  // Background
  bgPrimary: string;
  bgSecondary: string;
  bgTertiary: string;
  bgHover: string;
  bgActive: string;

  // Text
  textPrimary: string;
  textSecondary: string;
  textTertiary: string;
  textInverse: string;

  // Border
  borderPrimary: string;
  borderSecondary: string;
  borderFocus: string;

  // Brand
  brandPrimary: string;
  brandSecondary: string;
  brandHover: string;
  brandActive: string;

  // Semantic
  success: string;
  warning: string;
  error: string;
  info: string;

  // Accents
  accent1: string;
  accent2: string;
  accent3: string;

  // Shadows
  shadowSm: string;
  shadowMd: string;
  shadowLg: string;
}

// ============================================
// LIGHT THEME
// ============================================

export const lightTheme: ThemeColors = {
  // Background
  bgPrimary: '#ffffff',
  bgSecondary: '#f9fafb',
  bgTertiary: '#f3f4f6',
  bgHover: '#e5e7eb',
  bgActive: '#d1d5db',

  // Text
  textPrimary: '#111827',
  textSecondary: '#6b7280',
  textTertiary: '#9ca3af',
  textInverse: '#ffffff',

  // Border
  borderPrimary: '#e5e7eb',
  borderSecondary: '#d1d5db',
  borderFocus: '#3b82f6',

  // Brand
  brandPrimary: '#3b82f6',
  brandSecondary: '#60a5fa',
  brandHover: '#2563eb',
  brandActive: '#1d4ed8',

  // Semantic
  success: '#10b981',
  warning: '#f59e0b',
  error: '#ef4444',
  info: '#3b82f6',

  // Accents
  accent1: '#8b5cf6',
  accent2: '#ec4899',
  accent3: '#14b8a6',

  // Shadows
  shadowSm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
  shadowMd: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
  shadowLg: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
};

// ============================================
// DARK THEME
// ============================================

export const darkTheme: ThemeColors = {
  // Background
  bgPrimary: '#0f172a',
  bgSecondary: '#1e293b',
  bgTertiary: '#334155',
  bgHover: '#475569',
  bgActive: '#64748b',

  // Text
  textPrimary: '#f1f5f9',
  textSecondary: '#cbd5e1',
  textTertiary: '#94a3b8',
  textInverse: '#0f172a',

  // Border
  borderPrimary: '#334155',
  borderSecondary: '#475569',
  borderFocus: '#60a5fa',

  // Brand
  brandPrimary: '#3b82f6',
  brandSecondary: '#60a5fa',
  brandHover: '#2563eb',
  brandActive: '#1d4ed8',

  // Semantic
  success: '#22c55e',
  warning: '#fbbf24',
  error: '#f87171',
  info: '#60a5fa',

  // Accents
  accent1: '#a78bfa',
  accent2: '#f472b6',
  accent3: '#2dd4bf',

  // Shadows
  shadowSm: '0 1px 2px 0 rgba(0, 0, 0, 0.5)',
  shadowMd: '0 4px 6px -1px rgba(0, 0, 0, 0.5)',
  shadowLg: '0 10px 15px -3px rgba(0, 0, 0, 0.5)',
};

// ============================================
// NEON THEME
// ============================================

export const neonTheme: ThemeColors = {
  // Background
  bgPrimary: '#0a0a0f',
  bgSecondary: '#121218',
  bgTertiary: '#1a1a24',
  bgHover: '#252530',
  bgActive: '#30303c',

  // Text
  textPrimary: '#e0e0ff',
  textSecondary: '#b8b8d8',
  textTertiary: '#8888aa',
  textInverse: '#0a0a0f',

  // Border
  borderPrimary: '#2a2a3c',
  borderSecondary: '#3a3a4c',
  borderFocus: '#00ffff',

  // Brand
  brandPrimary: '#00ffff',
  brandSecondary: '#00ccff',
  brandHover: '#00e6ff',
  brandActive: '#00b3ff',

  // Semantic
  success: '#00ff88',
  warning: '#ffaa00',
  error: '#ff0055',
  info: '#00ccff',

  // Accents
  accent1: '#ff00ff',
  accent2: '#ff0088',
  accent3: '#00ff88',

  // Shadows
  shadowSm: '0 0 5px rgba(0, 255, 255, 0.3)',
  shadowMd: '0 0 15px rgba(0, 255, 255, 0.4)',
  shadowLg: '0 0 30px rgba(0, 255, 255, 0.5)',
};

// ============================================
// THEME MAP
// ============================================

export const themes: Record<Exclude<ThemeMode, 'auto'>, ThemeColors> = {
  light: lightTheme,
  dark: darkTheme,
  neon: neonTheme,
};

// ============================================
// CSS VARIABLE GENERATOR
// ============================================

export function generateCSSVariables(theme: ThemeColors): Record<string, string> {
  return {
    '--color-bg-primary': theme.bgPrimary,
    '--color-bg-secondary': theme.bgSecondary,
    '--color-bg-tertiary': theme.bgTertiary,
    '--color-bg-hover': theme.bgHover,
    '--color-bg-active': theme.bgActive,

    '--color-text-primary': theme.textPrimary,
    '--color-text-secondary': theme.textSecondary,
    '--color-text-tertiary': theme.textTertiary,
    '--color-text-inverse': theme.textInverse,

    '--color-border-primary': theme.borderPrimary,
    '--color-border-secondary': theme.borderSecondary,
    '--color-border-focus': theme.borderFocus,

    '--color-brand-primary': theme.brandPrimary,
    '--color-brand-secondary': theme.brandSecondary,
    '--color-brand-hover': theme.brandHover,
    '--color-brand-active': theme.brandActive,

    '--color-success': theme.success,
    '--color-warning': theme.warning,
    '--color-error': theme.error,
    '--color-info': theme.info,

    '--color-accent-1': theme.accent1,
    '--color-accent-2': theme.accent2,
    '--color-accent-3': theme.accent3,

    '--shadow-sm': theme.shadowSm,
    '--shadow-md': theme.shadowMd,
    '--shadow-lg': theme.shadowLg,
  };
}

// ============================================
// SYSTEM THEME DETECTION
// ============================================

export function getSystemTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'light';

  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  return prefersDark ? 'dark' : 'light';
}

// ============================================
// THEME METADATA
// ============================================

export interface ThemeMetadata {
  name: string;
  icon: string;
  description: string;
}

export const themeMetadata: Record<ThemeMode, ThemeMetadata> = {
  light: {
    name: 'Light',
    icon: '☀️',
    description: 'Clean and minimal light theme',
  },
  dark: {
    name: 'Dark',
    icon: '🌙',
    description: 'Easy on the eyes dark theme',
  },
  neon: {
    name: 'Neon',
    icon: '⚡',
    description: 'Futuristic cyberpunk theme',
  },
  auto: {
    name: 'Auto',
    icon: '🌓',
    description: 'Follow system preference',
  },
};
