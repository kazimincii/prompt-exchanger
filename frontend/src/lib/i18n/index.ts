// i18n Configuration
export type Locale = "tr" | "en";

export const defaultLocale: Locale = "tr";
export const locales: Locale[] = ["tr", "en"];

export const localeNames: Record<Locale, string> = {
  tr: "Türkçe",
  en: "English",
};

// Translation keys type
export interface Translations {
  common: {
    loading: string;
    error: string;
    success: string;
    cancel: string;
    save: string;
    delete: string;
    edit: string;
    create: string;
    search: string;
    filter: string;
    sort: string;
    back: string;
    next: string;
    previous: string;
    close: string;
    open: string;
    yes: string;
    no: string;
    confirm: string;
    retry: string;
  };
  auth: {
    login: string;
    logout: string;
    register: string;
    forgotPassword: string;
    resetPassword: string;
    email: string;
    password: string;
    confirmPassword: string;
    rememberMe: string;
  };
  nav: {
    home: string;
    explore: string;
    marketplace: string;
    collections: string;
    builder: string;
    dashboard: string;
    settings: string;
    profile: string;
    notifications: string;
  };
  errors: {
    notFound: string;
    serverError: string;
    unauthorized: string;
    forbidden: string;
    networkError: string;
  };
}
