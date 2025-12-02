import jwt, { SignOptions } from 'jsonwebtoken';

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET || 'dev-access-secret';
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'dev-refresh-secret';
const ACCESS_EXPIRY = process.env.JWT_ACCESS_EXPIRY || '15m';
const REFRESH_EXPIRY = process.env.JWT_REFRESH_EXPIRY || '7d';

// Fail-fast if production is using default secrets
if (
  process.env.NODE_ENV === 'production' &&
  (ACCESS_SECRET === 'dev-access-secret' || REFRESH_SECRET === 'dev-refresh-secret')
) {
  throw new Error('JWT secrets must be set in production');
}

export interface TokenPayload {
  userId: string;
  id: string; // Alias for userId for compatibility (auto-generated)
  email: string;
  role: string;
}

// Ensure payload always has id = userId for compatibility
function ensureId(payload: Omit<TokenPayload, 'id'>): TokenPayload {
  return { ...payload, id: payload.userId };
}

export function generateAccessToken(payload: Omit<TokenPayload, 'id'>): string {
  return jwt.sign(ensureId(payload), ACCESS_SECRET, { expiresIn: ACCESS_EXPIRY } as SignOptions);
}

export function generateRefreshToken(payload: Omit<TokenPayload, 'id'>): string {
  return jwt.sign(ensureId(payload), REFRESH_SECRET, { expiresIn: REFRESH_EXPIRY } as SignOptions);
}

export function verifyAccessToken(token: string): TokenPayload {
  try {
    return jwt.verify(token, ACCESS_SECRET) as TokenPayload;
  } catch (error) {
    throw new Error('Invalid access token');
  }
}

export function verifyRefreshToken(token: string): TokenPayload {
  try {
    return jwt.verify(token, REFRESH_SECRET) as TokenPayload;
  } catch (error) {
    throw new Error('Invalid refresh token');
  }
}
