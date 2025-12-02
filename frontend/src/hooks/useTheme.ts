"use client";

import { useState, useEffect, useCallback } from "react";
import { useLocalStorage } from "./useLocalStorage";

export type Theme = "light" | "dark" | "dim" | "neon" | "system";

export function useTheme() {
  const [theme, setThemeStorage] = useLocalStorage<Theme>("theme", "system");
  const [resolvedTheme, setResolvedTheme] = useState<Exclude<Theme, "system">>("dark");

  // Get system preference
  const getSystemTheme = useCallback((): Exclude<Theme, "system"> => {
    if (typeof window === "undefined") return "dark";
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }, []);

  // Apply theme to document
  const applyTheme = useCallback((newTheme: Exclude<Theme, "system">) => {
    const root = document.documentElement;
    
    // Remove all theme classes
    root.classList.remove("light", "dark", "dim", "neon");
    
    // Add new theme class
    root.classList.add(newTheme);
    
    // Update meta theme-color
    const metaThemeColor = document.querySelector('meta[name="theme-color"]');
    const themeColors: Record<Exclude<Theme, "system">, string> = {
      light: "#ffffff",
      dark: "#09090b",
      dim: "#1a1a1a",
      neon: "#0a0a12",
    };
    
    if (metaThemeColor) {
      metaThemeColor.setAttribute("content", themeColors[newTheme]);
    }
    
    setResolvedTheme(newTheme);
  }, []);

  // Set theme
  const setTheme = useCallback(
    (newTheme: Theme) => {
      setThemeStorage(newTheme);
      
      if (newTheme === "system") {
        applyTheme(getSystemTheme());
      } else {
        applyTheme(newTheme);
      }
    },
    [setThemeStorage, applyTheme, getSystemTheme]
  );

  // Initialize theme on mount
  useEffect(() => {
    if (theme === "system") {
      applyTheme(getSystemTheme());
    } else {
      applyTheme(theme);
    }
  }, [theme, applyTheme, getSystemTheme]);

  // Listen for system theme changes
  useEffect(() => {
    if (theme !== "system") return;

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = () => {
      applyTheme(getSystemTheme());
    };

    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, [theme, applyTheme, getSystemTheme]);

  // Toggle between light and dark
  const toggleTheme = useCallback(() => {
    const nextTheme = resolvedTheme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
  }, [resolvedTheme, setTheme]);

  // Cycle through all themes
  const cycleTheme = useCallback(() => {
    const themes: Theme[] = ["light", "dark", "dim", "neon"];
    const currentIndex = themes.indexOf(resolvedTheme);
    const nextIndex = (currentIndex + 1) % themes.length;
    setTheme(themes[nextIndex]);
  }, [resolvedTheme, setTheme]);

  return {
    theme,
    resolvedTheme,
    setTheme,
    toggleTheme,
    cycleTheme,
    isDark: resolvedTheme === "dark" || resolvedTheme === "dim" || resolvedTheme === "neon",
    isNeon: resolvedTheme === "neon",
  };
}

// Reduced motion preference
export function useReducedMotion() {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mediaQuery.matches);

    const handleChange = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches);
    };

    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  return prefersReducedMotion;
}

// High contrast preference with toggle
export function useHighContrast() {
  const [systemPrefersHighContrast, setSystemPrefersHighContrast] = useState(false);
  const [manualHighContrast, setManualHighContrast] = useState<boolean | null>(null);

  // Check system preference
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-contrast: high)");
    setSystemPrefersHighContrast(mediaQuery.matches);

    const handleChange = (e: MediaQueryListEvent) => {
      setSystemPrefersHighContrast(e.matches);
    };

    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  // Load manual preference from localStorage
  useEffect(() => {
    const stored = localStorage.getItem("high-contrast");
    if (stored !== null) {
      setManualHighContrast(stored === "true");
    }
  }, []);

  // Apply high contrast class
  useEffect(() => {
    const isHighContrast = manualHighContrast ?? systemPrefersHighContrast;
    
    if (isHighContrast) {
      document.documentElement.classList.add("high-contrast");
    } else {
      document.documentElement.classList.remove("high-contrast");
    }
  }, [manualHighContrast, systemPrefersHighContrast]);

  const toggleHighContrast = useCallback(() => {
    const newValue = !(manualHighContrast ?? systemPrefersHighContrast);
    setManualHighContrast(newValue);
    localStorage.setItem("high-contrast", String(newValue));
  }, [manualHighContrast, systemPrefersHighContrast]);

  const resetToSystem = useCallback(() => {
    setManualHighContrast(null);
    localStorage.removeItem("high-contrast");
  }, []);

  return {
    isHighContrast: manualHighContrast ?? systemPrefersHighContrast,
    systemPrefersHighContrast,
    isManuallySet: manualHighContrast !== null,
    toggleHighContrast,
    resetToSystem,
  };
}
