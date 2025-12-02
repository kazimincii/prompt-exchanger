"use client";

import { useCallback, useRef, useEffect } from "react";

// Focus management hook
export function useFocusManagement() {
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const saveFocus = useCallback(() => {
    previousFocusRef.current = document.activeElement as HTMLElement;
  }, []);

  const restoreFocus = useCallback(() => {
    previousFocusRef.current?.focus();
    previousFocusRef.current = null;
  }, []);

  const focusFirst = useCallback((container: HTMLElement | null) => {
    if (!container) return;
    const focusable = container.querySelector<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    focusable?.focus();
  }, []);

  const focusLast = useCallback((container: HTMLElement | null) => {
    if (!container) return;
    const focusables = container.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    focusables[focusables.length - 1]?.focus();
  }, []);

  return { saveFocus, restoreFocus, focusFirst, focusLast };
}

// Roving tabindex for lists/grids
interface UseRovingTabIndexOptions {
  itemCount: number;
  orientation?: "horizontal" | "vertical" | "both";
  loop?: boolean;
  onSelect?: (index: number) => void;
}

export function useRovingTabIndex({
  itemCount,
  orientation = "vertical",
  loop = true,
  onSelect,
}: UseRovingTabIndexOptions) {
  const activeIndexRef = useRef(0);
  const itemsRef = useRef<(HTMLElement | null)[]>([]);

  const setItemRef = useCallback((index: number) => (el: HTMLElement | null) => {
    itemsRef.current[index] = el;
  }, []);

  const focusItem = useCallback((index: number) => {
    const item = itemsRef.current[index];
    if (item) {
      item.focus();
      activeIndexRef.current = index;
    }
  }, []);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      const currentIndex = activeIndexRef.current;
      let nextIndex = currentIndex;

      const isHorizontal = orientation === "horizontal" || orientation === "both";
      const isVertical = orientation === "vertical" || orientation === "both";

      switch (e.key) {
        case "ArrowRight":
          if (isHorizontal) {
            e.preventDefault();
            nextIndex = currentIndex + 1;
          }
          break;
        case "ArrowLeft":
          if (isHorizontal) {
            e.preventDefault();
            nextIndex = currentIndex - 1;
          }
          break;
        case "ArrowDown":
          if (isVertical) {
            e.preventDefault();
            nextIndex = currentIndex + 1;
          }
          break;
        case "ArrowUp":
          if (isVertical) {
            e.preventDefault();
            nextIndex = currentIndex - 1;
          }
          break;
        case "Home":
          e.preventDefault();
          nextIndex = 0;
          break;
        case "End":
          e.preventDefault();
          nextIndex = itemCount - 1;
          break;
        case "Enter":
        case " ":
          e.preventDefault();
          onSelect?.(currentIndex);
          return;
        default:
          return;
      }

      // Handle looping
      if (loop) {
        if (nextIndex < 0) nextIndex = itemCount - 1;
        if (nextIndex >= itemCount) nextIndex = 0;
      } else {
        nextIndex = Math.max(0, Math.min(itemCount - 1, nextIndex));
      }

      focusItem(nextIndex);
    },
    [orientation, itemCount, loop, focusItem, onSelect]
  );

  const getItemProps = useCallback(
    (index: number) => ({
      ref: setItemRef(index),
      tabIndex: index === activeIndexRef.current ? 0 : -1,
      onKeyDown: handleKeyDown,
      onClick: () => {
        focusItem(index);
        onSelect?.(index);
      },
    }),
    [setItemRef, handleKeyDown, focusItem, onSelect]
  );

  return {
    activeIndex: activeIndexRef.current,
    focusItem,
    getItemProps,
  };
}

// Keyboard shortcut hook
interface KeyboardShortcut {
  key: string;
  ctrl?: boolean;
  shift?: boolean;
  alt?: boolean;
  meta?: boolean;
  action: () => void;
  description?: string;
}

export function useKeyboardShortcuts(shortcuts: KeyboardShortcut[]) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      for (const shortcut of shortcuts) {
        const keyMatch = e.key.toLowerCase() === shortcut.key.toLowerCase();
        const ctrlMatch = shortcut.ctrl ? e.ctrlKey : !e.ctrlKey;
        const shiftMatch = shortcut.shift ? e.shiftKey : !e.shiftKey;
        const altMatch = shortcut.alt ? e.altKey : !e.altKey;
        const metaMatch = shortcut.meta ? e.metaKey : !e.metaKey;

        if (keyMatch && ctrlMatch && shiftMatch && altMatch && metaMatch) {
          e.preventDefault();
          shortcut.action();
          return;
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [shortcuts]);
}
