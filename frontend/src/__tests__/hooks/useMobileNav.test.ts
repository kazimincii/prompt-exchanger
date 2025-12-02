import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useMobileNav, useTouchDevice, useSwipe } from '@/hooks/useMobileNav';

describe('useMobileNav Hook', () => {
  beforeEach(() => {
    // Reset window size
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 1024,
    });
  });

  afterEach(() => {
    document.body.style.overflow = '';
  });

  it('initializes with closed state', () => {
    const { result } = renderHook(() => useMobileNav());
    expect(result.current.isOpen).toBe(false);
  });

  it('detects desktop viewport', () => {
    Object.defineProperty(window, 'innerWidth', { value: 1024 });
    const { result } = renderHook(() => useMobileNav());
    expect(result.current.isMobile).toBe(false);
  });

  it('detects mobile viewport', () => {
    Object.defineProperty(window, 'innerWidth', { value: 500 });
    const { result } = renderHook(() => useMobileNav());
    
    act(() => {
      window.dispatchEvent(new Event('resize'));
    });
    
    expect(result.current.isMobile).toBe(true);
  });

  it('toggles open state', () => {
    const { result } = renderHook(() => useMobileNav());
    
    act(() => {
      result.current.toggle();
    });
    expect(result.current.isOpen).toBe(true);

    act(() => {
      result.current.toggle();
    });
    expect(result.current.isOpen).toBe(false);
  });

  it('opens navigation', () => {
    const { result } = renderHook(() => useMobileNav());
    
    act(() => {
      result.current.open();
    });
    expect(result.current.isOpen).toBe(true);
  });

  it('closes navigation', () => {
    const { result } = renderHook(() => useMobileNav());
    
    act(() => {
      result.current.open();
    });
    expect(result.current.isOpen).toBe(true);

    act(() => {
      result.current.close();
    });
    expect(result.current.isOpen).toBe(false);
  });
});

describe('useTouchDevice Hook', () => {
  it('detects non-touch device', () => {
    const { result } = renderHook(() => useTouchDevice());
    expect(result.current).toBe(false);
  });
});

describe('useSwipe Hook', () => {
  it('returns touch handlers', () => {
    const onSwipeLeft = vi.fn();
    const onSwipeRight = vi.fn();
    
    const { result } = renderHook(() => useSwipe(onSwipeLeft, onSwipeRight));
    
    expect(result.current.onTouchStart).toBeDefined();
    expect(result.current.onTouchMove).toBeDefined();
    expect(result.current.onTouchEnd).toBeDefined();
  });

  it('detects left swipe', () => {
    const onSwipeLeft = vi.fn();
    const onSwipeRight = vi.fn();
    
    const { result } = renderHook(() => useSwipe(onSwipeLeft, onSwipeRight, 50));
    
    act(() => {
      result.current.onTouchStart({ targetTouches: [{ clientX: 200 }] } as any);
      result.current.onTouchMove({ targetTouches: [{ clientX: 100 }] } as any);
      result.current.onTouchEnd();
    });
    
    expect(onSwipeLeft).toHaveBeenCalled();
    expect(onSwipeRight).not.toHaveBeenCalled();
  });

  it('detects right swipe', () => {
    const onSwipeLeft = vi.fn();
    const onSwipeRight = vi.fn();
    
    const { result } = renderHook(() => useSwipe(onSwipeLeft, onSwipeRight, 50));
    
    act(() => {
      result.current.onTouchStart({ targetTouches: [{ clientX: 100 }] } as any);
      result.current.onTouchMove({ targetTouches: [{ clientX: 200 }] } as any);
      result.current.onTouchEnd();
    });
    
    expect(onSwipeRight).toHaveBeenCalled();
    expect(onSwipeLeft).not.toHaveBeenCalled();
  });

  it('ignores swipe below threshold', () => {
    const onSwipeLeft = vi.fn();
    const onSwipeRight = vi.fn();
    
    const { result } = renderHook(() => useSwipe(onSwipeLeft, onSwipeRight, 50));
    
    act(() => {
      result.current.onTouchStart({ targetTouches: [{ clientX: 100 }] } as any);
      result.current.onTouchMove({ targetTouches: [{ clientX: 120 }] } as any);
      result.current.onTouchEnd();
    });
    
    expect(onSwipeLeft).not.toHaveBeenCalled();
    expect(onSwipeRight).not.toHaveBeenCalled();
  });
});
