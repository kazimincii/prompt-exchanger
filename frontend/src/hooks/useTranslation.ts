"use client";

import { useCallback, useMemo } from "react";
import { useLocalStorage } from "./useLocalStorage";
import { Locale, defaultLocale, Translations } from "@/lib/i18n";
import { tr } from "@/lib/i18n/tr";
import { en } from "@/lib/i18n/en";

const translations: Record<Locale, Translations> = { tr, en };

type NestedKeyOf<T> = T extends object
  ? { [K in keyof T]: K extends string ? (T[K] extends object ? `${K}.${NestedKeyOf<T[K]>}` : K) : never }[keyof T]
  : never;

type TranslationKey = NestedKeyOf<Translations>;

export function useTranslation() {
  const [locale, setLocale] = useLocalStorage<Locale>("locale", defaultLocale);

  const t = useCallback(
    (key: string, params?: Record<string, string | number>): string => {
      const keys = key.split(".");
      let value: unknown = translations[locale];

      for (const k of keys) {
        if (value && typeof value === "object" && k in value) {
          value = (value as Record<string, unknown>)[k];
        } else {
          return key; // Return key if translation not found
        }
      }

      if (typeof value !== "string") return key;

      // Replace params
      if (params) {
        return Object.entries(params).reduce(
          (str, [paramKey, paramValue]) => str.replace(`{{${paramKey}}}`, String(paramValue)),
          value
        );
      }

      return value;
    },
    [locale]
  );

  const changeLocale = useCallback(
    (newLocale: Locale) => {
      setLocale(newLocale);
      document.documentElement.lang = newLocale;
    },
    [setLocale]
  );

  return useMemo(
    () => ({
      t,
      locale,
      changeLocale,
    }),
    [t, locale, changeLocale]
  );
}
