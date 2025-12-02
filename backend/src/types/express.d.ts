import type { TokenPayload } from "../lib/jwt";

export type SupportedLanguage = 'en' | 'tr' | 'de' | 'fr' | 'es';

// Override passport's User type completely
declare global {
  namespace Express {
    // eslint-disable-next-line @typescript-eslint/no-empty-interface
    interface User extends TokenPayload {}
    
    interface Request {
      user?: TokenPayload;
      requestId?: string;
      apiVersion?: number;
      language?: SupportedLanguage;
      t?: (key: string, fallback?: string) => string;
    }
  }
}

export {};
