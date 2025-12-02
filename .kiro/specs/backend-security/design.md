# Design Document - Backend Security

## Overview

This design document describes the security architecture for the FLUX AI PRO backend. It covers authentication, authorization, rate limiting, input validation, and audit logging to protect user data and prevent abuse.

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                     Security Middleware Stack                    │
├─────────────────────────────────────────────────────────────────┤
│  1. Helmet (Security Headers)                                    │
│     ├── CSP: default-src 'self'                                 │
│     ├── Referrer-Policy: strict-origin-when-cross-origin        │
│     └── X-Content-Type-Options: nosniff                         │
├─────────────────────────────────────────────────────────────────┤
│  2. CORS Middleware                                              │
│     ├── Production: whitelist only                              │
│     ├── Credentials: strict origin validation                   │
│     └── Preflight: proper OPTIONS handling                      │
├─────────────────────────────────────────────────────────────────┤
│  3. Rate Limiter (Redis-backed)                                  │
│     ├── Auth endpoints: 5/min login, 3/min register             │
│     ├── Token refresh: 10/min                                   │
│     └── Generation: 20/min per user                             │
├─────────────────────────────────────────────────────────────────┤
│  4. Body Parser + Size Limits                                    │
│     ├── JSON: 1MB limit                                         │
│     └── File upload: 10MB limit                                 │
├─────────────────────────────────────────────────────────────────┤
│  5. Input Validation (Zod)                                       │
│     ├── Schema validation per endpoint                          │
│     ├── String trimming + length limits                         │
│     └── Type coercion + sanitization                            │
├─────────────────────────────────────────────────────────────────┤
│  6. Authentication (JWT + Passport)                              │
│     ├── Access token validation                                 │
│     ├── Refresh token with device tracking                      │
│     └── Token blacklist for revocation                          │
├─────────────────────────────────────────────────────────────────┤
│  7. Authorization (Ownership Check)                              │
│     ├── userId in all queries                                   │
│     ├── Ownership verification                                  │
│     └── Bulk operation validation                               │
├─────────────────────────────────────────────────────────────────┤
│  8. Audit Logger                                                 │
│     ├── Failed logins                                           │
│     ├── Critical deletions                                      │
│     └── Suspicious activity                                     │
└─────────────────────────────────────────────────────────────────┘
```

## Components and Interfaces

### 1. JWT Configuration (`config/jwt.ts`)

```typescript
interface JWTConfig {
  accessSecret: string;
  refreshSecret: string;
  accessExpiresIn: string;
  refreshExpiresIn: string;
  minSecretLength: number;
}

function validateJWTConfig(): void; // Throws if invalid
function isDefaultSecret(secret: string): boolean;
```

### 2. Rate Limiter (`middleware/rateLimit.ts`)

```typescript
interface RateLimitConfig {
  windowMs: number;
  max: number;
  keyGenerator: (req: Request) => string;
  handler: (req: Request, res: Response) => void;
}

const authLimiter: RateLimitConfig;      // 5/min
const registerLimiter: RateLimitConfig;  // 3/min
const refreshLimiter: RateLimitConfig;   // 10/min
const generateLimiter: RateLimitConfig;  // 20/min per user
```

### 3. Input Validator (`middleware/validate.ts`)

```typescript
import { z } from 'zod';

function validate<T>(schema: z.ZodSchema<T>): RequestHandler;

// Common schemas
const loginSchema: z.ZodSchema;
const registerSchema: z.ZodSchema;
const generateSchema: z.ZodSchema;
const templateSchema: z.ZodSchema;
```

### 4. Token Service (`services/token.service.ts`)

```typescript
interface TokenPayload {
  userId: string;
  email: string;
  role: string;
}

interface RefreshTokenData {
  token: string;
  userId: string;
  ip: string;
  userAgent: string;
  createdAt: Date;
  expiresAt: Date;
}

class TokenService {
  generateAccessToken(payload: TokenPayload): string;
  generateRefreshToken(userId: string, ip: string, ua: string): Promise<string>;
  validateAccessToken(token: string): TokenPayload | null;
  validateRefreshToken(token: string, ip: string, ua: string): Promise<RefreshTokenData | null>;
  revokeToken(token: string): Promise<void>;
  revokeAllUserTokens(userId: string): Promise<void>;
  isTokenBlacklisted(token: string): Promise<boolean>;
}
```

### 5. Audit Logger (`services/audit.service.ts`)

```typescript
enum AuditAction {
  LOGIN_FAILED = 'LOGIN_FAILED',
  LOGIN_SUCCESS = 'LOGIN_SUCCESS',
  RESOURCE_DELETED = 'RESOURCE_DELETED',
  RATE_LIMIT_EXCEEDED = 'RATE_LIMIT_EXCEEDED',
  SUSPICIOUS_ACTIVITY = 'SUSPICIOUS_ACTIVITY',
  TOKEN_REVOKED = 'TOKEN_REVOKED',
}

interface AuditEntry {
  action: AuditAction;
  userId?: string;
  ip: string;
  userAgent?: string;
  resourceType?: string;
  resourceId?: string;
  metadata?: Record<string, unknown>;
  timestamp: Date;
}

class AuditService {
  log(entry: Omit<AuditEntry, 'timestamp'>): Promise<void>;
  query(filters: AuditFilters): Promise<AuditEntry[]>;
  maskPII(entry: AuditEntry): AuditEntry;
}
```

### 6. Ownership Guard (`middleware/ownership.ts`)

```typescript
function requireOwnership(
  resourceType: 'image' | 'template' | 'collection' | 'workflow'
): RequestHandler;

function validateBulkOwnership(
  userId: string,
  resourceType: string,
  ids: string[]
): Promise<boolean>;
```

## Data Models

### RefreshToken (Prisma)

```prisma
model RefreshToken {
  id        String   @id @default(cuid())
  token     String   @unique
  userId    String
  ip        String
  userAgent String
  createdAt DateTime @default(now())
  expiresAt DateTime
  revoked   Boolean  @default(false)
  user      User     @relation(fields: [userId], references: [id])
}
```

### AuditLog (Prisma)

```prisma
model AuditLog {
  id           String   @id @default(cuid())
  action       String
  userId       String?
  ip           String
  userAgent    String?
  resourceType String?
  resourceId   String?
  metadata     Json?
  createdAt    DateTime @default(now())
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: JWT Secret Validation
*For any* production environment startup, the system SHALL reject default or missing JWT secrets.
**Validates: Requirements 1.1, 1.2**

### Property 2: Token Expiration Enforcement
*For any* expired or malformed JWT token, the system SHALL return 401 Unauthorized.
**Validates: Requirements 1.4**

### Property 3: Token Blacklist Enforcement
*For any* blacklisted token, the system SHALL reject it even if cryptographically valid.
**Validates: Requirements 1.5**

### Property 4: Login Rate Limiting
*For any* IP exceeding 5 login attempts per minute, the system SHALL return 429 with Retry-After header.
**Validates: Requirements 2.1, 2.5**

### Property 5: Registration Rate Limiting
*For any* IP exceeding 3 registration attempts per minute, the system SHALL return 429.
**Validates: Requirements 2.2**

### Property 6: Generation Rate Limiting
*For any* user exceeding 20 generation requests per minute, the system SHALL return 429.
**Validates: Requirements 2.4**

### Property 7: Zod Schema Validation
*For any* POST/PUT request with invalid body, the system SHALL return 400 with validation errors.
**Validates: Requirements 3.1, 3.2**

### Property 8: String Input Sanitization
*For any* string input, the system SHALL trim whitespace and enforce configured length limits.
**Validates: Requirements 3.3**

### Property 9: Payload Size Enforcement
*For any* JSON payload exceeding 1MB, the system SHALL return 413 Payload Too Large.
**Validates: Requirements 3.4**

### Property 10: Private File Protection
*For any* private file access without authentication, the system SHALL return 401.
**Validates: Requirements 4.1**

### Property 11: Signed URL Expiration
*For any* signed download URL, the URL SHALL expire after configured duration.
**Validates: Requirements 4.2**

### Property 12: CORS Origin Validation
*For any* request from non-whitelisted origin in production, the system SHALL return 403.
**Validates: Requirements 5.1, 5.4**

### Property 13: Security Headers Presence
*For any* HTTP response, the system SHALL include CSP, Referrer-Policy, and X-Content-Type-Options headers.
**Validates: Requirements 6.1, 6.4, 6.5**

### Property 14: Refresh Token Device Tracking
*For any* refresh token issuance, the system SHALL record IP and User-Agent.
**Validates: Requirements 7.1**

### Property 15: Suspicious Activity Detection
*For any* refresh token used from significantly different IP/UA, the system SHALL flag as suspicious.
**Validates: Requirements 7.2, 7.3**

### Property 16: Logout All Functionality
*For any* logout-all request, the system SHALL invalidate all user's refresh tokens.
**Validates: Requirements 7.4**

### Property 17: Failed Login Audit
*For any* failed login attempt, the system SHALL create audit log with IP and timestamp.
**Validates: Requirements 8.1**

### Property 18: Deletion Audit
*For any* critical resource deletion, the system SHALL create audit log with user and resource info.
**Validates: Requirements 8.2**

### Property 19: PII Masking in Audit
*For any* audit log query response, the system SHALL mask PII fields.
**Validates: Requirements 8.5**

### Property 20: Authorization Header Masking
*For any* logged request, the system SHALL mask Authorization header values.
**Validates: Requirements 9.3**

### Property 21: Error Response Safety
*For any* error response to client, the system SHALL not include stack traces.
**Validates: Requirements 9.4**

### Property 22: Query Ownership Enforcement
*For any* database query with user data, the system SHALL include userId in where clause.
**Validates: Requirements 11.2**

### Property 23: Ownership Verification
*For any* findUnique result, the system SHALL verify ownership before returning to client.
**Validates: Requirements 11.3**

### Property 24: Bulk Operation Authorization
*For any* bulk operation, the system SHALL validate all resource IDs belong to requesting user.
**Validates: Requirements 11.4**

## Error Handling

### Security Error Responses

| Code | Scenario | Response |
|------|----------|----------|
| 400 | Validation failed | `{ error: "Validation failed", details: [...] }` |
| 401 | Invalid/expired token | `{ error: "Unauthorized" }` |
| 403 | CORS violation / Forbidden | `{ error: "Forbidden" }` |
| 413 | Payload too large | `{ error: "Payload too large" }` |
| 429 | Rate limit exceeded | `{ error: "Too many requests", retryAfter: 60 }` |

### Error Logging

- Log security events with severity levels
- Never log sensitive data (passwords, tokens, PII)
- Include request ID for correlation

## Testing Strategy

### Property-Based Testing

- Library: **fast-check** for TypeScript
- Minimum iterations: 100 per property
- Format: `**Feature: backend-security, Property {number}: {property_text}**`

### Test Categories

1. **JWT Tests**: Secret validation, token lifecycle, blacklist
2. **Rate Limit Tests**: Various endpoints, Retry-After header
3. **Validation Tests**: Schema validation, size limits
4. **CORS Tests**: Origin validation, preflight handling
5. **Audit Tests**: Log creation, PII masking
6. **Authorization Tests**: Ownership checks, bulk operations
