# Implementation Plan

## 1. JWT Configuration and Validation

- [x] 1.1 Create JWT configuration module
  - Create `backend/src/config/jwt.ts`
  - Implement `validateJWTConfig()` to check secrets on startup
  - Implement `isDefaultSecret()` to detect default values
  - Enforce minimum 32 character secret length
  - _Requirements: 1.1, 1.2, 1.3_

- [ ]* 1.2 Write property tests for JWT configuration
  - **Property 1: JWT Secret Validation**
  - **Validates: Requirements 1.1, 1.2**

- [x] 1.3 Implement token blacklist
  - Add Redis-based token blacklist
  - Implement `addToBlacklist(token: string, expiresAt: Date)`
  - Implement `isBlacklisted(token: string): boolean`
  - _Requirements: 1.5_

- [ ]* 1.4 Write property tests for token validation
  - **Property 2: Token Expiration Enforcement**
  - **Property 3: Token Blacklist Enforcement**
  - **Validates: Requirements 1.4, 1.5**

## 2. Rate Limiting Implementation

- [x] 2.1 Create rate limiter middleware
  - Update `backend/src/middleware/rateLimit.middleware.ts`
  - Configure Redis store for distributed rate limiting
  - Implement IP-based key generation
  - Add Retry-After header to 429 responses
  - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5_

- [x] 2.2 Configure endpoint-specific limits
  - Login: 5 requests per minute per IP
  - Register: 3 requests per minute per IP
  - Token refresh: 10 requests per minute per IP
  - Image generation: 20 requests per minute per user
  - _Requirements: 2.1, 2.2, 2.3, 2.4_

- [ ]* 2.3 Write property tests for rate limiting
  - **Property 4: Login Rate Limiting**
  - **Property 5: Registration Rate Limiting**
  - **Property 6: Generation Rate Limiting**
  - **Validates: Requirements 2.1, 2.2, 2.4, 2.5**

## 3. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## 4. Input Validation with Zod

- [x] 4.1 Create validation middleware
  - Create `backend/src/middleware/validate.ts`
  - Implement generic `validate<T>(schema)` middleware
  - Return 400 with detailed error messages on failure
  - _Requirements: 3.1, 3.2_

- [x] 4.2 Create Zod schemas for all endpoints
  - Create `backend/src/schemas/auth.schema.ts` (login, register)
  - Create `backend/src/schemas/generate.schema.ts` (image, video)
  - Create `backend/src/schemas/template.schema.ts` (CRUD)
  - Add string trimming and length limits
  - _Requirements: 3.1, 3.3_

- [x] 4.3 Configure body size limits
  - Set JSON body limit to 1MB
  - Set file upload limit to 10MB
  - Return 413 for oversized payloads
  - _Requirements: 3.4, 3.5_

- [ ]* 4.4 Write property tests for validation
  - **Property 7: Zod Schema Validation**
  - **Property 8: String Input Sanitization**
  - **Property 9: Payload Size Enforcement**
  - **Validates: Requirements 3.1, 3.2, 3.3, 3.4**

## 5. CORS and Security Headers

- [x] 5.1 Configure Helmet middleware
  - Update `backend/src/middleware/security.ts`
  - Set CSP: default-src 'self', img-src data: blob: https:
  - Set Referrer-Policy: strict-origin-when-cross-origin
  - Set X-Content-Type-Options: nosniff
  - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5_

- [x] 5.2 Configure CORS middleware
  - Create production domain whitelist
  - Implement strict origin validation for credentials
  - Handle preflight OPTIONS requests
  - Return 403 for non-whitelisted origins
  - _Requirements: 5.1, 5.2, 5.3, 5.4_

- [ ]* 5.3 Write property tests for security headers
  - **Property 12: CORS Origin Validation**
  - **Property 13: Security Headers Presence**
  - **Validates: Requirements 5.1, 5.4, 6.1, 6.4, 6.5**

## 6. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## 7. Token Service with Device Tracking

- [x] 7.1 Create token service
  - Create `backend/src/services/token.service.ts`
  - Implement access token generation/validation
  - Implement refresh token with IP/UA tracking
  - Store refresh tokens in database
  - _Requirements: 7.1_

- [x] 7.2 Implement suspicious activity detection
  - Compare IP/UA on refresh token use
  - Flag significant changes as suspicious
  - Revoke all tokens on suspicious activity
  - _Requirements: 7.2, 7.3_

- [x] 7.3 Implement logout-all functionality
  - Add endpoint to revoke all user tokens
  - Mark all refresh tokens as revoked in database
  - _Requirements: 7.4_

- [ ]* 7.4 Write property tests for token service
  - **Property 14: Refresh Token Device Tracking**
  - **Property 15: Suspicious Activity Detection**
  - **Property 16: Logout All Functionality**
  - **Validates: Requirements 7.1, 7.2, 7.3, 7.4**

## 8. Audit Logging

- [x] 8.1 Create audit service
  - Create `backend/src/services/audit.service.ts`
  - Implement `log(entry)` for creating audit records
  - Implement `query(filters)` for retrieving logs
  - Implement `maskPII(entry)` for response sanitization
  - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5_

- [x] 8.2 Add Prisma model for audit logs
  - Add AuditLog model to schema.prisma
  - Run migration
  - _Requirements: 8.1_

- [x] 8.3 Integrate audit logging
  - Log failed login attempts
  - Log critical resource deletions
  - Log rate limit violations
  - Log suspicious activity
  - _Requirements: 8.1, 8.2, 8.3, 8.4_

- [ ]* 8.4 Write property tests for audit logging
  - **Property 17: Failed Login Audit**
  - **Property 18: Deletion Audit**
  - **Property 19: PII Masking in Audit**
  - **Validates: Requirements 8.1, 8.2, 8.5**

## 9. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## 10. Secrets and Error Handling

- [x] 10.1 Implement request logging sanitization
  - Mask Authorization headers in logs
  - Mask sensitive query parameters
  - Mask request body passwords
  - _Requirements: 9.3_

- [x] 10.2 Implement safe error responses
  - Remove stack traces from production errors
  - Return generic error messages to clients
  - Log full errors server-side only
  - _Requirements: 9.4_

- [ ]* 10.3 Write property tests for secrets handling
  - **Property 20: Authorization Header Masking**
  - **Property 21: Error Response Safety**
  - **Validates: Requirements 9.3, 9.4**

## 11. Database Authorization Guards

- [x] 11.1 Create ownership middleware
  - Create `backend/src/middleware/ownership.ts`
  - Implement `requireOwnership(resourceType)` middleware
  - Verify resource belongs to requesting user
  - _Requirements: 11.3_

- [x] 11.2 Update all queries with userId filter
  - Audit all Prisma queries
  - Add userId to all where clauses
  - Implement helper for safe queries
  - _Requirements: 11.2_

- [x] 11.3 Implement bulk operation validation
  - Create `validateBulkOwnership(userId, type, ids)`
  - Verify all IDs belong to user before operation
  - _Requirements: 11.4_

- [ ]* 11.4 Write property tests for authorization
  - **Property 22: Query Ownership Enforcement**
  - **Property 23: Ownership Verification**
  - **Property 24: Bulk Operation Authorization**
  - **Validates: Requirements 11.2, 11.3, 11.4**

## 12. File Upload Security

- [x] 12.1 Implement private file protection
  - Require authentication for private files
  - Generate signed URLs with expiration
  - Validate file types on upload
  - _Requirements: 4.1, 4.2, 4.4_

- [ ]* 12.2 Write property tests for file security
  - **Property 10: Private File Protection**
  - **Property 11: Signed URL Expiration**
  - **Validates: Requirements 4.1, 4.2**

## 13. Final Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.
