/**
 * ===================================
 * BACKEND I18N SUPPORT
 * ===================================
 * Internationalization for error messages and responses
 */

import { Request, Response, NextFunction } from 'express';

// Supported languages
export const SUPPORTED_LANGUAGES = ['en', 'tr'] as const;
export type SupportedLanguage = typeof SUPPORTED_LANGUAGES[number];

// Default language
export const DEFAULT_LANGUAGE: SupportedLanguage = 'en';

// Translation messages
const messages: Record<SupportedLanguage, Record<string, string>> = {
  en: {
    // Auth errors
    'auth.unauthorized': 'Unauthorized. Please log in.',
    'auth.forbidden': 'You do not have permission to perform this action.',
    'auth.invalidCredentials': 'Invalid email or password.',
    'auth.emailExists': 'Email already exists.',
    'auth.usernameExists': 'Username already exists.',
    'auth.invalidToken': 'Invalid or expired token.',
    'auth.accountLocked': 'Account is locked. Please try again later.',
    'auth.emailNotVerified': 'Please verify your email address.',
    'auth.2faRequired': 'Two-factor authentication required.',
    'auth.invalid2faCode': 'Invalid 2FA code.',
    'auth.sessionExpired': 'Session expired. Please log in again.',

    // Validation errors
    'validation.required': 'This field is required.',
    'validation.email': 'Please enter a valid email address.',
    'validation.minLength': 'Must be at least {min} characters.',
    'validation.maxLength': 'Must be at most {max} characters.',
    'validation.passwordWeak': 'Password is too weak.',
    'validation.invalidFormat': 'Invalid format.',

    // Resource errors
    'resource.notFound': 'Resource not found.',
    'resource.alreadyExists': 'Resource already exists.',
    'resource.deleted': 'Resource has been deleted.',

    // Rate limiting
    'rateLimit.exceeded': 'Too many requests. Please try again later.',
    'rateLimit.dailyLimitReached': 'Daily limit reached.',

    // Image generation
    'image.generationFailed': 'Image generation failed.',
    'image.invalidPrompt': 'Invalid prompt.',
    'image.promptTooLong': 'Prompt is too long.',
    'image.insufficientCredits': 'Insufficient credits.',

    // API Keys
    'apiKey.invalid': 'Invalid API key.',
    'apiKey.expired': 'API key has expired.',
    'apiKey.limitExceeded': 'API key rate limit exceeded.',

    // General
    'error.internal': 'An internal error occurred.',
    'error.badRequest': 'Bad request.',
    'error.serviceUnavailable': 'Service temporarily unavailable.',
    'success.created': 'Successfully created.',
    'success.updated': 'Successfully updated.',
    'success.deleted': 'Successfully deleted.',
  },
  tr: {
    // Auth errors
    'auth.unauthorized': 'Yetkisiz. Lütfen giriş yapın.',
    'auth.forbidden': 'Bu işlemi yapmaya yetkiniz yok.',
    'auth.invalidCredentials': 'Geçersiz e-posta veya şifre.',
    'auth.emailExists': 'Bu e-posta zaten kullanılıyor.',
    'auth.usernameExists': 'Bu kullanıcı adı zaten kullanılıyor.',
    'auth.invalidToken': 'Geçersiz veya süresi dolmuş token.',
    'auth.accountLocked': 'Hesap kilitlendi. Lütfen daha sonra tekrar deneyin.',
    'auth.emailNotVerified': 'Lütfen e-posta adresinizi doğrulayın.',
    'auth.2faRequired': 'İki faktörlü kimlik doğrulama gerekli.',
    'auth.invalid2faCode': 'Geçersiz 2FA kodu.',
    'auth.sessionExpired': 'Oturum süresi doldu. Lütfen tekrar giriş yapın.',

    // Validation errors
    'validation.required': 'Bu alan zorunludur.',
    'validation.email': 'Lütfen geçerli bir e-posta adresi girin.',
    'validation.minLength': 'En az {min} karakter olmalıdır.',
    'validation.maxLength': 'En fazla {max} karakter olmalıdır.',
    'validation.passwordWeak': 'Şifre çok zayıf.',
    'validation.invalidFormat': 'Geçersiz format.',

    // Resource errors
    'resource.notFound': 'Kaynak bulunamadı.',
    'resource.alreadyExists': 'Kaynak zaten mevcut.',
    'resource.deleted': 'Kaynak silindi.',

    // Rate limiting
    'rateLimit.exceeded': 'Çok fazla istek. Lütfen daha sonra tekrar deneyin.',
    'rateLimit.dailyLimitReached': 'Günlük limite ulaşıldı.',

    // Image generation
    'image.generationFailed': 'Görsel oluşturma başarısız.',
    'image.invalidPrompt': 'Geçersiz prompt.',
    'image.promptTooLong': 'Prompt çok uzun.',
    'image.insufficientCredits': 'Yetersiz kredi.',

    // API Keys
    'apiKey.invalid': 'Geçersiz API anahtarı.',
    'apiKey.expired': 'API anahtarının süresi dolmuş.',
    'apiKey.limitExceeded': 'API anahtarı hız limiti aşıldı.',

    // General
    'error.internal': 'Dahili bir hata oluştu.',
    'error.badRequest': 'Geçersiz istek.',
    'error.serviceUnavailable': 'Servis geçici olarak kullanılamıyor.',
    'success.created': 'Başarıyla oluşturuldu.',
    'success.updated': 'Başarıyla güncellendi.',
    'success.deleted': 'Başarıyla silindi.',
  },
};

/**
 * Get language from request
 */
export function getLanguageFromRequest(req: Request): SupportedLanguage {
  // Check Accept-Language header
  const acceptLanguage = req.headers['accept-language'];
  
  if (acceptLanguage) {
    // Parse Accept-Language header (e.g., "tr-TR,tr;q=0.9,en-US;q=0.8,en;q=0.7")
    const languages = acceptLanguage
      .split(',')
      .map(lang => {
        const [code, qValue] = lang.trim().split(';q=');
        return {
          code: code.split('-')[0].toLowerCase(),
          q: qValue ? parseFloat(qValue) : 1,
        };
      })
      .sort((a, b) => b.q - a.q);

    for (const lang of languages) {
      if (SUPPORTED_LANGUAGES.includes(lang.code as SupportedLanguage)) {
        return lang.code as SupportedLanguage;
      }
    }
  }

  // Check query parameter
  const queryLang = req.query.lang as string;
  if (queryLang && SUPPORTED_LANGUAGES.includes(queryLang as SupportedLanguage)) {
    return queryLang as SupportedLanguage;
  }

  return DEFAULT_LANGUAGE;
}

/**
 * Translate a message key
 */
export function t(
  key: string,
  lang: SupportedLanguage = DEFAULT_LANGUAGE,
  params?: Record<string, string | number>
): string {
  const message = messages[lang]?.[key] || messages[DEFAULT_LANGUAGE]?.[key] || key;

  if (params) {
    return Object.entries(params).reduce(
      (msg, [paramKey, paramValue]) => msg.replace(`{${paramKey}}`, String(paramValue)),
      message
    );
  }

  return message;
}

/**
 * I18n middleware - adds translation function to request
 */
export function i18nMiddleware(req: Request, res: Response, next: NextFunction): void {
  const lang = getLanguageFromRequest(req);
  
  // Add language and translation function to request
  (req as any).lang = lang;
  (req as any).t = (key: string, params?: Record<string, string | number>) => t(key, lang, params);

  // Add Content-Language header to response
  res.setHeader('Content-Language', lang);

  next();
}

/**
 * Create localized error response
 */
export function localizedError(
  req: Request,
  statusCode: number,
  messageKey: string,
  params?: Record<string, string | number>
): { error: string; message: string; statusCode: number } {
  const lang = (req as any).lang || getLanguageFromRequest(req);
  
  return {
    error: t('error.internal', lang),
    message: t(messageKey, lang, params),
    statusCode,
  };
}

export default {
  t,
  getLanguageFromRequest,
  i18nMiddleware,
  localizedError,
  SUPPORTED_LANGUAGES,
  DEFAULT_LANGUAGE,
};
