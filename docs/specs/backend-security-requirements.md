# Backend Security - Requirements (COMPLETED)

> **Status:** ✅ All core tasks completed
> **Completed Date:** December 2024

---

# Requirements Document

## Introduction

This document specifies the security requirements for the FLUX AI PRO backend. The system handles user authentication, image generation, credit transactions, and sensitive API operations.

## Glossary

- **JWT**: JSON Web Token used for stateless authentication
- **Rate Limiting**: Mechanism to limit request frequency per IP/user
- **CORS**: Cross-Origin Resource Sharing policy
- **CSP**: Content Security Policy for preventing XSS attacks
- **Audit Log**: Record of security-relevant events
- **PII**: Personally Identifiable Information

## Requirements

### Requirement 1 - JWT Management ✅

1. ✅ WHEN the application starts in production THEN the Backend SHALL verify JWT_ACCESS_SECRET is not the default value
2. ✅ WHEN JWT_ACCESS_SECRET is missing or default THEN the Backend SHALL refuse to start and log an error
3. ✅ WHEN generating tokens THEN the Backend SHALL use cryptographically secure secrets (min 32 characters)
4. ✅ WHEN validating tokens THEN the Backend SHALL reject expired or malformed tokens with 401 response
5. ✅ WHEN a token is compromised THEN the Backend SHALL support token revocation via blacklist

### Requirement 2 - Rate Limiting ✅

1. ✅ WHEN login attempts exceed 5 per minute per IP THEN the Backend SHALL return 429 Too Many Requests
2. ✅ WHEN registration attempts exceed 3 per minute per IP THEN the Backend SHALL return 429 Too Many Requests
3. ✅ WHEN token refresh attempts exceed 10 per minute per IP THEN the Backend SHALL return 429 Too Many Requests
4. ✅ WHEN image generation requests exceed 20 per minute per user THEN the Backend SHALL return 429 Too Many Requests
5. ✅ WHILE rate limit is exceeded THEN the Backend SHALL include Retry-After header in response

### Requirement 3 - Input Validation ✅

1. ✅ WHEN POST/PUT request body is received THEN the Backend SHALL validate against Zod schema
2. ✅ WHEN validation fails THEN the Backend SHALL return 400 with detailed error messages
3. ✅ WHEN string input is received THEN the Backend SHALL trim whitespace and enforce length limits
4. ✅ WHEN JSON payload exceeds 1MB THEN the Backend SHALL return 413 Payload Too Large
5. ✅ WHEN file upload exceeds 10MB THEN the Backend SHALL return 413 Payload Too Large

### Requirement 4 - File Security ✅

1. ✅ WHEN a file is marked private THEN the Backend SHALL require authentication to access
2. ✅ WHEN generating download URLs THEN the Backend SHALL use signed URLs with expiration
3. ✅ WHEN serving static files THEN the Backend SHALL only serve from public directory
4. ✅ WHEN file type is not allowed THEN the Backend SHALL reject upload with 400 error

### Requirement 5 - CORS ✅

1. ✅ WHEN in production THEN the Backend SHALL only allow requests from whitelisted domains
2. ✅ WHEN credentials are included THEN the Backend SHALL validate origin strictly
3. ✅ WHEN preflight request is received THEN the Backend SHALL respond with correct CORS headers
4. ✅ WHEN origin is not whitelisted THEN the Backend SHALL return 403 Forbidden

### Requirement 6 - Security Headers ✅

1. ✅ WHEN response is sent THEN the Backend SHALL include Content-Security-Policy header
2. ✅ WHEN CSP is configured THEN the Backend SHALL set default-src to 'self'
3. ✅ WHEN images are loaded THEN the Backend SHALL allow data:, blob:, and https: sources
4. ✅ WHEN response is sent THEN the Backend SHALL include Referrer-Policy: strict-origin-when-cross-origin
5. ✅ WHEN response is sent THEN the Backend SHALL include X-Content-Type-Options: nosniff

### Requirement 7 - Session Protection ✅

1. ✅ WHEN refresh token is issued THEN the Backend SHALL record IP address and User-Agent
2. ✅ WHEN refresh token is used from different IP/UA THEN the Backend SHALL flag as suspicious
3. ✅ WHEN suspicious activity is detected THEN the Backend SHALL revoke all user tokens
4. ✅ WHEN user requests logout-all THEN the Backend SHALL invalidate all refresh tokens

### Requirement 8 - Audit Logging ✅

1. ✅ WHEN login fails THEN the Backend SHALL log IP, timestamp, and attempted username
2. ✅ WHEN critical resource is deleted THEN the Backend SHALL log user, resource ID, and timestamp
3. ✅ WHEN rate limit is exceeded THEN the Backend SHALL log IP and endpoint
4. ✅ WHEN suspicious activity is detected THEN the Backend SHALL create audit record
5. ✅ WHEN audit log is queried THEN the Backend SHALL mask PII in responses

### Requirement 9 - Secrets Management ✅

1. ✅ WHEN logging requests THEN the Backend SHALL mask Authorization headers
2. ✅ WHEN error occurs THEN the Backend SHALL not expose stack traces to clients

### Requirement 11 - Database Authorization ✅

1. ✅ WHEN querying with user input THEN the Backend SHALL use parameterized queries via Prisma
2. ✅ WHEN filtering by userId THEN the Backend SHALL always include userId in where clause
3. ✅ WHEN findUnique returns result THEN the Backend SHALL verify ownership before returning
4. ✅ WHEN bulk operations are performed THEN the Backend SHALL validate all IDs belong to user
