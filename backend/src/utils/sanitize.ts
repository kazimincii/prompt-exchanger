/**
 * Sanitization Utilities
 * 
 * Functions for masking sensitive data in logs and responses.
 * 
 * @module utils/sanitize
 */

// ============================================
// SENSITIVE FIELD PATTERNS
// ============================================

const SENSITIVE_HEADERS = [
  'authorization',
  'cookie',
  'x-api-key',
  'x-auth-token',
  'x-csrf-token'
];

const SENSITIVE_BODY_FIELDS = [
  'password',
  'passwordConfirm',
  'currentPassword',
  'newPassword',
  'token',
  'refreshToken',
  'accessToken',
  'secret',
  'apiKey',
  'creditCard',
  'cardNumber',
  'cvv',
  'ssn',
  'socialSecurityNumber'
];

const SENSITIVE_QUERY_PARAMS = [
  'token',
  'key',
  'secret',
  'password',
  'apiKey'
];

// ============================================
// MASKING FUNCTIONS
// ============================================

/**
 * Masks a string value, showing only first 2 and last 2 characters.
 */
export function maskString(value: string, showChars: number = 2): string {
  if (!value || value.length <= showChars * 2) {
    return '*'.repeat(value?.length || 4);
  }
  return `${value.slice(0, showChars)}${'*'.repeat(value.length - showChars * 2)}${value.slice(-showChars)}`;
}

/**
 * Masks email address, showing only first char and domain.
 */
export function maskEmail(email: string): string {
  const [local, domain] = email.split('@');
  if (!domain) return maskString(email);
  return `${local[0]}***@${domain}`;
}

// ============================================
// REQUEST SANITIZATION
// ============================================

/**
 * Sanitizes request headers for logging.
 */
export function sanitizeHeaders(headers: Record<string, unknown>): Record<string, unknown> {
  const sanitized: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(headers)) {
    const lowerKey = key.toLowerCase();
    
    if (SENSITIVE_HEADERS.includes(lowerKey)) {
      sanitized[key] = '[REDACTED]';
    } else {
      sanitized[key] = value;
    }
  }

  return sanitized;
}

/**
 * Sanitizes request body for logging.
 */
export function sanitizeBody(body: Record<string, unknown>): Record<string, unknown> {
  if (!body || typeof body !== 'object') return body;

  const sanitized: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(body)) {
    const lowerKey = key.toLowerCase();
    
    if (SENSITIVE_BODY_FIELDS.some(field => lowerKey.includes(field.toLowerCase()))) {
      sanitized[key] = '[REDACTED]';
    } else if (typeof value === 'object' && value !== null) {
      sanitized[key] = sanitizeBody(value as Record<string, unknown>);
    } else {
      sanitized[key] = value;
    }
  }

  return sanitized;
}

/**
 * Sanitizes query parameters for logging.
 */
export function sanitizeQuery(query: Record<string, unknown>): Record<string, unknown> {
  const sanitized: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(query)) {
    const lowerKey = key.toLowerCase();
    
    if (SENSITIVE_QUERY_PARAMS.some(param => lowerKey.includes(param.toLowerCase()))) {
      sanitized[key] = '[REDACTED]';
    } else {
      sanitized[key] = value;
    }
  }

  return sanitized;
}

/**
 * Sanitizes a full request object for logging.
 */
export function sanitizeRequest(req: {
  method?: string;
  path?: string;
  headers?: Record<string, unknown>;
  body?: Record<string, unknown>;
  query?: Record<string, unknown>;
}): Record<string, unknown> {
  return {
    method: req.method,
    path: req.path,
    headers: req.headers ? sanitizeHeaders(req.headers) : undefined,
    body: req.body ? sanitizeBody(req.body) : undefined,
    query: req.query ? sanitizeQuery(req.query) : undefined
  };
}

// ============================================
// ERROR SANITIZATION
// ============================================

/**
 * Creates a safe error response for clients.
 * Removes stack traces and internal details in production.
 */
export function createSafeErrorResponse(
  error: Error,
  isProduction: boolean = process.env.NODE_ENV === 'production'
): {
  error: string;
  message: string;
  code?: string;
  stack?: string;
} {
  // Known error types that are safe to expose
  const safeErrors = [
    'ValidationError',
    'UnauthorizedError',
    'ForbiddenError',
    'NotFoundError',
    'ConflictError',
    'RateLimitError'
  ];

  const errorName = error.name || 'Error';
  const isSafeError = safeErrors.includes(errorName);

  if (isProduction && !isSafeError) {
    return {
      error: 'Internal Server Error',
      message: 'An unexpected error occurred. Please try again later.',
      code: 'INTERNAL_ERROR'
    };
  }

  return {
    error: errorName,
    message: error.message,
    code: (error as Error & { code?: string }).code,
    ...(!isProduction && { stack: error.stack })
  };
}

/**
 * Sanitizes error for logging (keeps details but masks sensitive data).
 */
export function sanitizeErrorForLogging(error: Error & { 
  request?: Record<string, unknown>;
  response?: Record<string, unknown>;
}): Record<string, unknown> {
  return {
    name: error.name,
    message: error.message,
    stack: error.stack,
    request: error.request ? sanitizeRequest(error.request) : undefined,
    response: error.response
  };
}

export default {
  maskString,
  maskEmail,
  sanitizeHeaders,
  sanitizeBody,
  sanitizeQuery,
  sanitizeRequest,
  createSafeErrorResponse,
  sanitizeErrorForLogging
};
