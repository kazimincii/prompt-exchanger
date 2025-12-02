/**
 * Toast Helpers for Image Analysis
 * 
 * Maps error codes to user-friendly toast messages.
 * 
 * @module image-analysis/toast-helpers
 */

export interface ToastConfig {
  title: string;
  description: string;
  variant: 'default' | 'destructive';
}

/**
 * Maps HTTP status codes to toast configurations.
 */
export function getErrorToast(status: number, message?: string): ToastConfig {
  switch (status) {
    case 400:
      return {
        title: 'Geçersiz Giriş',
        description: message || 'Lütfen URL\'yi kontrol edin ve tekrar deneyin.',
        variant: 'destructive'
      };
    
    case 408:
      return {
        title: 'Zaman Aşımı',
        description: 'Analiz zaman aşımına uğradı. Lütfen tekrar deneyin.',
        variant: 'destructive'
      };
    
    case 413:
      return {
        title: 'Dosya Çok Büyük',
        description: 'Görsel boyutu 10MB\'ı aşamaz.',
        variant: 'destructive'
      };
    
    case 429:
      return {
        title: 'Çok Fazla İstek',
        description: 'Lütfen biraz bekleyip tekrar deneyin.',
        variant: 'destructive'
      };
    
    case 0:
      return {
        title: 'İptal Edildi',
        description: 'Analiz işlemi iptal edildi.',
        variant: 'default'
      };
    
    case 500:
    default:
      return {
        title: 'Analiz Hatası',
        description: message || 'Bir hata oluştu. Lütfen tekrar deneyin.',
        variant: 'destructive'
      };
  }
}

/**
 * Gets success toast for completed analysis.
 */
export function getSuccessToast(method: string): ToastConfig {
  const methodLabels: Record<string, string> = {
    backend: 'Backend API',
    openai: 'OpenAI Vision',
    mock: 'Yerel Analiz'
  };
  
  return {
    title: 'Analiz Tamamlandı',
    description: `${methodLabels[method] || method} ile analiz edildi.`,
    variant: 'default'
  };
}

/**
 * Gets warning toast for mock fallback.
 */
export function getMockFallbackToast(): ToastConfig {
  return {
    title: 'Çevrimdışı Mod',
    description: 'Harici servisler kullanılamıyor. Yerel analiz kullanıldı.',
    variant: 'default'
  };
}
