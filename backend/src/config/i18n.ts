/**
 * ===================================
 * i18n CONFIGURATION
 * ===================================
 * Multi-language support for API responses
 */

export type SupportedLanguage = 'en' | 'tr' | 'de' | 'fr' | 'es';

export const translations = {
  en: {
    errors: {
      unauthorized: 'Unauthorized access',
      forbidden: 'You do not have permission to perform this action',
      notFound: 'Resource not found',
      validation: 'Validation error',
      serverError: 'An internal server error occurred',
      tooManyRequests: 'Too many requests. Please try again later',
    },
    auth: {
      loginSuccess: 'Login successful',
      logoutSuccess: 'Logout successful',
      registrationSuccess: 'Registration successful',
      invalidCredentials: 'Invalid email or password',
      emailExists: 'Email already registered',
      usernameExists: 'Username already taken',
      passwordResetSent: 'Password reset email sent',
      passwordResetSuccess: 'Password reset successful',
    },
    credits: {
      insufficient: 'Insufficient credits',
      deducted: 'Credits deducted successfully',
      added: 'Credits added successfully',
      balance: 'Credit balance',
    },
    images: {
      generated: 'Image generated successfully',
      deleted: 'Image deleted successfully',
      notFound: 'Image not found',
      generationFailed: 'Image generation failed',
    },
    templates: {
      created: 'Template created successfully',
      updated: 'Template updated successfully',
      deleted: 'Template deleted successfully',
      notFound: 'Template not found',
    },
  },
  tr: {
    errors: {
      unauthorized: 'Yetkisiz erişim',
      forbidden: 'Bu işlemi gerçekleştirme yetkiniz yok',
      notFound: 'Kaynak bulunamadı',
      validation: 'Doğrulama hatası',
      serverError: 'Bir sunucu hatası oluştu',
      tooManyRequests: 'Çok fazla istek. Lütfen daha sonra tekrar deneyin',
    },
    auth: {
      loginSuccess: 'Giriş başarılı',
      logoutSuccess: 'Çıkış başarılı',
      registrationSuccess: 'Kayıt başarılı',
      invalidCredentials: 'Geçersiz e-posta veya şifre',
      emailExists: 'E-posta zaten kayıtlı',
      usernameExists: 'Kullanıcı adı zaten alınmış',
      passwordResetSent: 'Şifre sıfırlama e-postası gönderildi',
      passwordResetSuccess: 'Şifre sıfırlama başarılı',
    },
    credits: {
      insufficient: 'Yetersiz kredi',
      deducted: 'Kredi başarıyla düşüldü',
      added: 'Kredi başarıyla eklendi',
      balance: 'Kredi bakiyesi',
    },
    images: {
      generated: 'Görsel başarıyla oluşturuldu',
      deleted: 'Görsel başarıyla silindi',
      notFound: 'Görsel bulunamadı',
      generationFailed: 'Görsel oluşturma başarısız',
    },
    templates: {
      created: 'Şablon başarıyla oluşturuldu',
      updated: 'Şablon başarıyla güncellendi',
      deleted: 'Şablon başarıyla silindi',
      notFound: 'Şablon bulunamadı',
    },
  },
  de: {
    errors: {
      unauthorized: 'Unbefugter Zugriff',
      forbidden: 'Sie haben keine Berechtigung für diese Aktion',
      notFound: 'Ressource nicht gefunden',
      validation: 'Validierungsfehler',
      serverError: 'Ein interner Serverfehler ist aufgetreten',
      tooManyRequests: 'Zu viele Anfragen. Bitte versuchen Sie es später erneut',
    },
    auth: {
      loginSuccess: 'Anmeldung erfolgreich',
      logoutSuccess: 'Abmeldung erfolgreich',
      registrationSuccess: 'Registrierung erfolgreich',
      invalidCredentials: 'Ungültige E-Mail oder Passwort',
      emailExists: 'E-Mail bereits registriert',
      usernameExists: 'Benutzername bereits vergeben',
      passwordResetSent: 'Passwort-Reset-E-Mail gesendet',
      passwordResetSuccess: 'Passwort erfolgreich zurückgesetzt',
    },
    credits: {
      insufficient: 'Unzureichende Credits',
      deducted: 'Credits erfolgreich abgezogen',
      added: 'Credits erfolgreich hinzugefügt',
      balance: 'Credit-Guthaben',
    },
    images: {
      generated: 'Bild erfolgreich generiert',
      deleted: 'Bild erfolgreich gelöscht',
      notFound: 'Bild nicht gefunden',
      generationFailed: 'Bildgenerierung fehlgeschlagen',
    },
    templates: {
      created: 'Vorlage erfolgreich erstellt',
      updated: 'Vorlage erfolgreich aktualisiert',
      deleted: 'Vorlage erfolgreich gelöscht',
      notFound: 'Vorlage nicht gefunden',
    },
  },
  fr: {
    errors: {
      unauthorized: 'Accès non autorisé',
      forbidden: "Vous n'avez pas la permission d'effectuer cette action",
      notFound: 'Ressource introuvable',
      validation: 'Erreur de validation',
      serverError: 'Une erreur interne du serveur est survenue',
      tooManyRequests: 'Trop de requêtes. Veuillez réessayer plus tard',
    },
    auth: {
      loginSuccess: 'Connexion réussie',
      logoutSuccess: 'Déconnexion réussie',
      registrationSuccess: 'Inscription réussie',
      invalidCredentials: 'E-mail ou mot de passe invalide',
      emailExists: 'E-mail déjà enregistré',
      usernameExists: "Nom d'utilisateur déjà pris",
      passwordResetSent: 'E-mail de réinitialisation du mot de passe envoyé',
      passwordResetSuccess: 'Réinitialisation du mot de passe réussie',
    },
    credits: {
      insufficient: 'Crédits insuffisants',
      deducted: 'Crédits déduits avec succès',
      added: 'Crédits ajoutés avec succès',
      balance: 'Solde de crédits',
    },
    images: {
      generated: 'Image générée avec succès',
      deleted: 'Image supprimée avec succès',
      notFound: 'Image introuvable',
      generationFailed: "Échec de la génération d'image",
    },
    templates: {
      created: 'Modèle créé avec succès',
      updated: 'Modèle mis à jour avec succès',
      deleted: 'Modèle supprimé avec succès',
      notFound: 'Modèle introuvable',
    },
  },
  es: {
    errors: {
      unauthorized: 'Acceso no autorizado',
      forbidden: 'No tienes permiso para realizar esta acción',
      notFound: 'Recurso no encontrado',
      validation: 'Error de validación',
      serverError: 'Ocurrió un error interno del servidor',
      tooManyRequests: 'Demasiadas solicitudes. Por favor, inténtalo más tarde',
    },
    auth: {
      loginSuccess: 'Inicio de sesión exitoso',
      logoutSuccess: 'Cierre de sesión exitoso',
      registrationSuccess: 'Registro exitoso',
      invalidCredentials: 'Correo electrónico o contraseña inválidos',
      emailExists: 'Correo electrónico ya registrado',
      usernameExists: 'Nombre de usuario ya existe',
      passwordResetSent: 'Correo de restablecimiento de contraseña enviado',
      passwordResetSuccess: 'Restablecimiento de contraseña exitoso',
    },
    credits: {
      insufficient: 'Créditos insuficientes',
      deducted: 'Créditos deducidos exitosamente',
      added: 'Créditos añadidos exitosamente',
      balance: 'Saldo de créditos',
    },
    images: {
      generated: 'Imagen generada exitosamente',
      deleted: 'Imagen eliminada exitosamente',
      notFound: 'Imagen no encontrada',
      generationFailed: 'Falló la generación de imagen',
    },
    templates: {
      created: 'Plantilla creada exitosamente',
      updated: 'Plantilla actualizada exitosamente',
      deleted: 'Plantilla eliminada exitosamente',
      notFound: 'Plantilla no encontrada',
    },
  },
};

/**
 * Get translation for a key
 */
export function t(
  key: string,
  language: SupportedLanguage = 'en',
  fallback?: string
): string {
  const keys = key.split('.');
  let value: any = translations[language];

  for (const k of keys) {
    value = value?.[k];
    if (!value) break;
  }

  return (value as string) || fallback || key;
}

/**
 * Middleware to detect user language
 */
import { Request, Response, NextFunction, RequestHandler } from 'express';

export interface LocalizedRequest extends Request {
  language: SupportedLanguage;
  t: (key: string, fallback?: string) => string;
}

export const i18nMiddleware: RequestHandler = (
  req: Request,
  _res: Response,
  next: NextFunction
) => {
  const localizedReq = req as LocalizedRequest;
  // Detect language from:
  // 1. Query parameter (?lang=tr)
  // 2. Header (Accept-Language)
  // 3. User preference from database
  // 4. Default to 'en'

  const queryLang = req.query.lang as string;
  const headerLang = req.headers['accept-language']?.split(',')[0]?.split('-')[0];

  let language: SupportedLanguage = 'en';

  if (queryLang && ['en', 'tr', 'de', 'fr', 'es'].includes(queryLang)) {
    language = queryLang as SupportedLanguage;
  } else if (headerLang && ['en', 'tr', 'de', 'fr', 'es'].includes(headerLang)) {
    language = headerLang as SupportedLanguage;
  }

  // Attach language and translation function to request
  localizedReq.language = language;
  localizedReq.t = (key: string, fallback?: string) => t(key, language, fallback);

  next();
}
