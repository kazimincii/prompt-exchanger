/**
 * ============================================
 * KEYBOARD SHORTCUTS HOOK
 * ============================================
 * Global keyboard shortcuts management
 */

import { useEffect, useCallback } from 'react';

export interface KeyboardShortcut {
  key: string;
  ctrl?: boolean;
  alt?: boolean;
  shift?: boolean;
  meta?: boolean; // Command on Mac
  handler: (event: KeyboardEvent) => void;
  description?: string;
  preventDefault?: boolean;
}

interface UseKeyboardShortcutsOptions {
  shortcuts: KeyboardShortcut[];
  enabled?: boolean;
}

export function useKeyboardShortcuts({
  shortcuts,
  enabled = true,
}: UseKeyboardShortcutsOptions) {
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (!enabled) return;

      // Don't trigger shortcuts when typing in input fields
      const target = event.target as HTMLElement;
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.contentEditable === 'true'
      ) {
        // Allow Escape key even in input fields
        if (event.key !== 'Escape') {
          return;
        }
      }

      for (const shortcut of shortcuts) {
        const keyMatches = event.key.toLowerCase() === shortcut.key.toLowerCase();
        const ctrlMatches = !shortcut.ctrl || event.ctrlKey;
        const altMatches = !shortcut.alt || event.altKey;
        const shiftMatches = !shortcut.shift || event.shiftKey;
        const metaMatches = !shortcut.meta || event.metaKey;

        if (keyMatches && ctrlMatches && altMatches && shiftMatches && metaMatches) {
          if (shortcut.preventDefault !== false) {
            event.preventDefault();
          }
          shortcut.handler(event);
          break;
        }
      }
    },
    [shortcuts, enabled]
  );

  useEffect(() => {
    if (!enabled) return;

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown, enabled]);
}

/**
 * Default keyboard shortcuts for prompt builder
 */
export const DEFAULT_BUILDER_SHORTCUTS: KeyboardShortcut[] = [
  {
    key: 'z',
    ctrl: true,
    description: 'Undo',
    handler: () => {
      // Will be connected to undo/redo hook
      window.dispatchEvent(new CustomEvent('builder:undo'));
    },
  },
  {
    key: 'y',
    ctrl: true,
    description: 'Redo',
    handler: () => {
      window.dispatchEvent(new CustomEvent('builder:redo'));
    },
  },
  {
    key: 's',
    ctrl: true,
    description: 'Save',
    handler: () => {
      window.dispatchEvent(new CustomEvent('builder:save'));
    },
  },
  {
    key: 'k',
    ctrl: true,
    description: 'Open command palette',
    handler: () => {
      window.dispatchEvent(new CustomEvent('builder:command-palette'));
    },
  },
  {
    key: 'Escape',
    description: 'Close modals/panels',
    handler: () => {
      window.dispatchEvent(new CustomEvent('builder:escape'));
    },
  },
  {
    key: '/',
    ctrl: true,
    description: 'Toggle shortcuts help',
    handler: () => {
      window.dispatchEvent(new CustomEvent('builder:shortcuts-help'));
    },
  },
  {
    key: '1',
    alt: true,
    description: 'Navigate to Scene panel',
    handler: () => {
      window.dispatchEvent(new CustomEvent('builder:navigate', { detail: 'scene' }));
    },
  },
  {
    key: '2',
    alt: true,
    description: 'Navigate to Environment panel',
    handler: () => {
      window.dispatchEvent(new CustomEvent('builder:navigate', { detail: 'environment' }));
    },
  },
  {
    key: '3',
    alt: true,
    description: 'Navigate to Lighting panel',
    handler: () => {
      window.dispatchEvent(new CustomEvent('builder:navigate', { detail: 'lighting' }));
    },
  },
  {
    key: '4',
    alt: true,
    description: 'Navigate to Camera panel',
    handler: () => {
      window.dispatchEvent(new CustomEvent('builder:navigate', { detail: 'camera' }));
    },
  },
  {
    key: '5',
    alt: true,
    description: 'Navigate to Style panel',
    handler: () => {
      window.dispatchEvent(new CustomEvent('builder:navigate', { detail: 'style' }));
    },
  },
  {
    key: 'Enter',
    ctrl: true,
    description: 'Generate image',
    handler: () => {
      window.dispatchEvent(new CustomEvent('builder:generate'));
    },
  },
];
