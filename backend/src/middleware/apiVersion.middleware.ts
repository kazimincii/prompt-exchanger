import { Router, Request, Response, NextFunction } from 'express';

// ============================================
// API VERSION MIDDLEWARE
// ============================================

/**
 * Extract API version from request
 * Supports: /api/v1/..., /api/v2/..., or header X-API-Version
 */
export function extractApiVersion(req: Request, res: Response, next: NextFunction): void {
  // Check URL path for version
  const pathMatch = req.path.match(/^\/api\/v(\d+)/);
  if (pathMatch) {
    req.apiVersion = parseInt(pathMatch[1], 10);
  } else {
    // Check header
    const headerVersion = req.get('X-API-Version');
    req.apiVersion = headerVersion ? parseInt(headerVersion, 10) : 1;
  }

  // Set response header
  res.set('X-API-Version', String(req.apiVersion));

  next();
}

/**
 * Require minimum API version
 */
export function requireApiVersion(minVersion: number) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if ((req.apiVersion || 1) < minVersion) {
      res.status(400).json({
        error: 'API Version Required',
        message: `This endpoint requires API version ${minVersion} or higher. Current: ${req.apiVersion || 1}`,
        code: 'API_VERSION_REQUIRED',
      });
      return;
    }
    next();
  };
}

/**
 * Deprecation warning middleware
 */
export function deprecatedEndpoint(message: string, sunsetDate?: string) {
  return (_req: Request, res: Response, next: NextFunction): void => {
    res.set('Deprecation', 'true');
    res.set('X-Deprecation-Notice', message);
    if (sunsetDate) {
      res.set('Sunset', sunsetDate);
    }
    next();
  };
}

// ============================================
// VERSIONED ROUTER FACTORY
// ============================================

interface VersionedRouterOptions {
  version: number;
  prefix?: string;
}

export function createVersionedRouter(options: VersionedRouterOptions): Router {
  const router = Router();
  const { version } = options;

  // Add version info to all responses
  router.use((req: Request, res: Response, next: NextFunction) => {
    req.apiVersion = version;
    res.set('X-API-Version', String(version));
    next();
  });

  return router;
}

// ============================================
// BACKWARD COMPATIBILITY MIDDLEWARE
// ============================================

interface FieldMapping {
  from: string;
  to: string;
  transform?: (value: unknown) => unknown;
}

/**
 * Transform request body for backward compatibility
 */
export function backwardCompatibility(mappings: FieldMapping[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.body || typeof req.body !== 'object') {
      next();
      return;
    }

    for (const mapping of mappings) {
      const { from, to, transform } = mapping;
      
      // Check if old field exists and new field doesn't
      if (req.body[from] !== undefined && req.body[to] === undefined) {
        const value = req.body[from];
        req.body[to] = transform ? transform(value) : value;
        
        // Optionally remove old field
        // delete req.body[from];
      }
    }

    next();
  };
}

/**
 * Transform response for backward compatibility
 */
export function transformResponse(version: number, transformer: (data: unknown, version: number) => unknown) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const originalJson = res.json.bind(res);

    res.json = function (data: unknown) {
      const requestVersion = req.apiVersion || 1;
      
      if (requestVersion < version) {
        data = transformer(data, requestVersion);
      }

      return originalJson(data);
    };

    next();
  };
}

// ============================================
// TYPE AUGMENTATION
// ============================================

declare global {
  namespace Express {
    interface Request {
      apiVersion?: number;
    }
  }
}

export default {
  extractApiVersion,
  requireApiVersion,
  deprecatedEndpoint,
  createVersionedRouter,
  backwardCompatibility,
  transformResponse,
};
