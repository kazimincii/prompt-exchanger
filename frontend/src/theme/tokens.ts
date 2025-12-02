/**
 * ===================================
 * FLUX AI PRO - DESIGN TOKENS
 * ===================================
 * Unified token system for Light/Dark/Neon themes
 */

// ============================================
// COLOR TOKENS
// ============================================

export const colors = {
  light: {
    // Surface layers
    surface0: '#ffffff',
    surface1: '#f8f9fa',
    surface2: '#f1f3f5',
    
    // Text layers
    textStrong: '#111111',
    textDefault: '#333333',
    textMuted: '#666666',
    textInverse: '#ffffff',
    
    // Accent colors
    accent: '#6366f1',
    accentStrong: '#4f46e5',
    accentSoft: '#eef2ff',
    
    // Status colors
    positive: '#10b981',
    warning: '#f59e0b',
    danger: '#ef4444',
    info: '#3b82f6',
    
    // Border colors
    borderSubtle: '#e5e7eb',
    border: '#d1d5db',
    borderStrong: '#9ca3af',
    
    // Overlay
    overlay: 'rgba(0, 0, 0, 0.4)',
    glass: 'rgba(255, 255, 255, 0.6)',
    
    // Icon colors
    iconMuted: '#9ca3af',
    iconDefault: '#6b7280',
    iconStrong: '#374151',
  },
  
  dark: {
    // Surface layers
    surface0: '#0a0a0f',
    surface1: '#111118',
    surface2: '#1a1a24',
    
    // Text layers
    textStrong: '#f8f8f8',
    textDefault: '#e8e8e8',
    textMuted: '#a0a0a0',
    textInverse: '#111111',
    
    // Accent colors
    accent: '#818cf8',
    accentStrong: '#6366f1',
    accentSoft: 'rgba(99, 102, 241, 0.15)',
    
    // Status colors
    positive: '#34d399',
    warning: '#fbbf24',
    danger: '#f87171',
    info: '#60a5fa',
    
    // Border colors
    borderSubtle: '#27272a',
    border: '#3f3f46',
    borderStrong: '#52525b',
    
    // Overlay
    overlay: 'rgba(0, 0, 0, 0.6)',
    glass: 'rgba(17, 17, 24, 0.8)',
    
    // Icon colors
    iconMuted: '#71717a',
    iconDefault: '#a1a1aa',
    iconStrong: '#d4d4d8',
  },
  
  neon: {
    // Surface layers
    surface0: '#050508',
    surface1: '#0a0a10',
    surface2: '#12121a',
    
    // Text layers
    textStrong: '#ffffff',
    textDefault: '#e0e0e0',
    textMuted: '#888888',
    textInverse: '#000000',
    
    // Accent colors (neon purple/pink)
    accent: '#a855f7',
    accentStrong: '#9333ea',
    accentSoft: 'rgba(168, 85, 247, 0.15)',
    
    // Status colors (brighter for neon)
    positive: '#4ade80',
    warning: '#facc15',
    danger: '#fb7185',
    info: '#38bdf8',
    
    // Border colors
    borderSubtle: '#1f1f2e',
    border: '#2d2d44',
    borderStrong: '#3d3d5c',
    
    // Overlay (with color tint)
    overlay: 'rgba(10, 0, 20, 0.7)',
    glass: 'rgba(10, 10, 16, 0.85)',
    
    // Icon colors
    iconMuted: '#666680',
    iconDefault: '#9999b3',
    iconStrong: '#ccccdd',
    
    // Neon-specific glow colors
    glowPrimary: 'rgba(168, 85, 247, 0.4)',
    glowSecondary: 'rgba(236, 72, 153, 0.3)',
  },
};

// ============================================
// TYPOGRAPHY TOKENS
// ============================================

export const typography = {
  fontFamily: {
    display: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    body: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    code: '"JetBrains Mono", "Fira Code", monospace',
  },
  
  fontSize: {
    xs: '0.75rem',    // 12px
    sm: '0.875rem',   // 14px
    md: '1rem',       // 16px
    lg: '1.125rem',   // 18px
    xl: '1.25rem',    // 20px
    '2xl': '1.5rem',  // 24px
    '3xl': '1.875rem', // 30px
    '4xl': '2.25rem', // 36px
  },
  
  lineHeight: {
    tight: '1.25',
    normal: '1.5',
    relaxed: '1.75',
  },
  
  fontWeight: {
    normal: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
  },
};

// ============================================
// SPACING TOKENS
// ============================================

export const spacing = {
  0: '0',
  1: '0.25rem',  // 4px
  2: '0.5rem',   // 8px
  3: '0.75rem',  // 12px
  4: '1rem',     // 16px
  5: '1.25rem',  // 20px
  6: '1.5rem',   // 24px
  8: '2rem',     // 32px
  10: '2.5rem',  // 40px
  12: '3rem',    // 48px
  16: '4rem',    // 64px
};

// ============================================
// RADIUS TOKENS
// ============================================

export const radius = {
  sm: '0.5rem',   // 8px
  md: '0.75rem',  // 12px
  lg: '1rem',     // 16px
  xl: '1.5rem',   // 24px
  full: '9999px',
};

// ============================================
// SHADOW TOKENS
// ============================================

export const shadows = {
  light: {
    xs: '0 1px 2px rgba(0, 0, 0, 0.05)',
    sm: '0 2px 4px rgba(0, 0, 0, 0.06)',
    md: '0 4px 8px rgba(0, 0, 0, 0.08)',
    lg: '0 8px 16px rgba(0, 0, 0, 0.1)',
    xl: '0 16px 32px rgba(0, 0, 0, 0.12)',
  },
  dark: {
    xs: '0 1px 2px rgba(0, 0, 0, 0.3)',
    sm: '0 2px 4px rgba(0, 0, 0, 0.4)',
    md: '0 4px 8px rgba(0, 0, 0, 0.5)',
    lg: '0 8px 16px rgba(0, 0, 0, 0.6)',
    xl: '0 16px 32px rgba(0, 0, 0, 0.7)',
  },
  neon: {
    xs: '0 1px 2px rgba(0, 0, 0, 0.4)',
    sm: '0 2px 4px rgba(0, 0, 0, 0.5)',
    md: '0 4px 8px rgba(0, 0, 0, 0.6)',
    lg: '0 8px 16px rgba(0, 0, 0, 0.7)',
    xl: '0 16px 32px rgba(0, 0, 0, 0.8)',
    glow: '0 0 20px rgba(168, 85, 247, 0.3)',
    glowStrong: '0 0 40px rgba(168, 85, 247, 0.5)',
  },
};

// ============================================
// BLUR TOKENS
// ============================================

export const blur = {
  sm: '4px',
  md: '8px',
  lg: '12px',
  xl: '16px',
};

// ============================================
// OPACITY TOKENS
// ============================================

export const opacity = {
  '02': '0.02',
  '05': '0.05',
  '08': '0.08',
  '12': '0.12',
  '20': '0.20',
  '40': '0.40',
  '60': '0.60',
  '80': '0.80',
};

// ============================================
// ANIMATION TOKENS
// ============================================

export const animation = {
  duration: {
    fast: '120ms',
    normal: '220ms',
    slow: '320ms',
  },
  easing: {
    standard: 'cubic-bezier(0.16, 1, 0.3, 1)',
    exit: 'cubic-bezier(0.4, 0, 1, 1)',
    bounce: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
  },
};

// ============================================
// Z-INDEX TOKENS
// ============================================

export const zIndex = {
  base: 1,
  dropdown: 1000,
  sticky: 1100,
  modal: 1200,
  popover: 1300,
  toast: 1400,
  tooltip: 1500,
};

// ============================================
// BREAKPOINTS
// ============================================

export const breakpoints = {
  xs: '480px',
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  '2xl': '1536px',
};

// ============================================
// COMPONENT SIZES
// ============================================

export const componentSizes = {
  button: {
    sm: { height: '32px', padding: '0 12px', fontSize: '13px' },
    md: { height: '40px', padding: '0 16px', fontSize: '14px' },
    lg: { height: '48px', padding: '0 24px', fontSize: '16px' },
  },
  input: {
    sm: { height: '32px', padding: '0 10px', fontSize: '13px' },
    md: { height: '44px', padding: '0 14px', fontSize: '14px' },
    lg: { height: '52px', padding: '0 18px', fontSize: '16px' },
  },
  icon: {
    xs: '14px',
    sm: '16px',
    md: '18px',
    lg: '20px',
    xl: '24px',
  },
  avatar: {
    xs: '24px',
    sm: '32px',
    md: '40px',
    lg: '48px',
    xl: '64px',
  },
};

// ============================================
// CHART PALETTE
// ============================================

export const chartPalette = {
  light: ['#6366f1', '#8b5cf6', '#ec4899', '#f43f5e', '#f97316', '#eab308', '#22c55e', '#14b8a6'],
  dark: ['#818cf8', '#a78bfa', '#f472b6', '#fb7185', '#fb923c', '#facc15', '#4ade80', '#2dd4bf'],
  neon: ['#a855f7', '#c084fc', '#f472b6', '#fb7185', '#fb923c', '#fde047', '#4ade80', '#22d3ee'],
};

// ============================================
// EXPORT THEME OBJECT
// ============================================

export type ThemeMode = 'light' | 'dark' | 'neon';

export const getThemeTokens = (mode: ThemeMode) => ({
  colors: colors[mode],
  typography,
  spacing,
  radius,
  shadows: shadows[mode],
  blur,
  opacity,
  animation,
  zIndex,
  breakpoints,
  componentSizes,
  chartPalette: chartPalette[mode],
});

export default {
  colors,
  typography,
  spacing,
  radius,
  shadows,
  blur,
  opacity,
  animation,
  zIndex,
  breakpoints,
  componentSizes,
  chartPalette,
  getThemeTokens,
};
