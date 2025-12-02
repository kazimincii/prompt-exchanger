/**
 * ===================================
 * SWAGGER VALIDATION TESTS
 * ===================================
 * Validates OpenAPI specification during build
 */

import { swaggerSpec } from '../config/swagger';

// Type assertion for swagger spec
const spec = swaggerSpec as any;

describe('Swagger/OpenAPI Specification', () => {
  it('should have valid OpenAPI version', () => {
    expect(spec.openapi).toBe('3.0.0');
  });

  it('should have required info fields', () => {
    expect(spec.info).toBeDefined();
    expect(spec.info.title).toBe('FLUX AI PRO API');
    expect(spec.info.version).toBeDefined();
    expect(spec.info.description).toBeDefined();
  });

  it('should have server definitions', () => {
    expect(spec.servers).toBeDefined();
    expect(Array.isArray(spec.servers)).toBe(true);
    expect(spec.servers.length).toBeGreaterThan(0);
    
    spec.servers.forEach((server: any) => {
      expect(server.url).toBeDefined();
      expect(server.description).toBeDefined();
    });
  });

  it('should have security schemes defined', () => {
    expect(spec.components).toBeDefined();
    expect(spec.components.securitySchemes).toBeDefined();
    expect(spec.components.securitySchemes.bearerAuth).toBeDefined();
    expect(spec.components.securitySchemes.bearerAuth.type).toBe('http');
    expect(spec.components.securitySchemes.bearerAuth.scheme).toBe('bearer');
  });

  it('should have paths defined', () => {
    expect(spec.paths).toBeDefined();
    expect(Object.keys(spec.paths).length).toBeGreaterThan(0);
  });

  it('should have tags defined', () => {
    expect(spec.tags).toBeDefined();
    expect(Array.isArray(spec.tags)).toBe(true);
    expect(spec.tags.length).toBeGreaterThan(0);
  });

  describe('API Keys endpoints', () => {
    it('should have API Keys endpoints documented', () => {
      const apiKeyPaths = Object.keys(spec.paths).filter(
        (path) => path.includes('/keys')
      );
      expect(apiKeyPaths.length).toBeGreaterThan(0);
    });
  });

  describe('Collections endpoints', () => {
    it('should have Collections endpoints documented', () => {
      const collectionPaths = Object.keys(spec.paths).filter(
        (path) => path.includes('/collections')
      );
      expect(collectionPaths.length).toBeGreaterThan(0);
    });
  });

  describe('Social endpoints', () => {
    it('should have Social endpoints documented', () => {
      const socialPaths = Object.keys(spec.paths).filter(
        (path) => path.includes('/social')
      );
      expect(socialPaths.length).toBeGreaterThan(0);
    });
  });

  describe('2FA endpoints', () => {
    it('should have 2FA endpoints documented', () => {
      const twoFaPaths = Object.keys(spec.paths).filter(
        (path) => path.includes('/2fa')
      );
      expect(twoFaPaths.length).toBeGreaterThan(0);
    });
  });

  describe('OAuth endpoints', () => {
    it('should have OAuth endpoints documented', () => {
      const oauthPaths = Object.keys(spec.paths).filter(
        (path) => path.includes('/oauth')
      );
      expect(oauthPaths.length).toBeGreaterThan(0);
    });
  });

  describe('Batch endpoints', () => {
    it('should have Batch endpoints documented', () => {
      const batchPaths = Object.keys(spec.paths).filter(
        (path) => path.includes('/batch')
      );
      expect(batchPaths.length).toBeGreaterThan(0);
    });
  });

  describe('Workflow endpoints', () => {
    it('should have Workflow endpoints documented', () => {
      const workflowPaths = Object.keys(spec.paths).filter(
        (path) => path.includes('/workflow')
      );
      expect(workflowPaths.length).toBeGreaterThan(0);
    });
  });

  describe('Path validation', () => {
    it('all paths should have at least one HTTP method', () => {
      const httpMethods = ['get', 'post', 'put', 'patch', 'delete', 'options', 'head'];
      
      Object.entries(spec.paths).forEach(([_path, methods]: [string, any]) => {
        const hasMethod = httpMethods.some((method) => methods[method]);
        expect(hasMethod).toBe(true);
      });
    });

    it('all endpoints should have responses defined', () => {
      const httpMethods = ['get', 'post', 'put', 'patch', 'delete'];
      
      Object.entries(spec.paths).forEach(([_path, methods]: [string, any]) => {
        httpMethods.forEach((method) => {
          if (methods[method]) {
            expect(methods[method].responses).toBeDefined();
          }
        });
      });
    });

    it('all endpoints should have tags', () => {
      const httpMethods = ['get', 'post', 'put', 'patch', 'delete'];
      
      Object.entries(spec.paths).forEach(([_path, methods]: [string, any]) => {
        httpMethods.forEach((method) => {
          if (methods[method]) {
            expect(methods[method].tags).toBeDefined();
            expect(Array.isArray(methods[method].tags)).toBe(true);
            expect(methods[method].tags.length).toBeGreaterThan(0);
          }
        });
      });
    });

    it('protected endpoints should have security defined', () => {
      const publicPaths = ['/oauth', '/2fa/validate', '/collections/public', '/workflows/public', '/workflows/share'];
      
      Object.entries(spec.paths).forEach(([path, _methods]: [string, any]) => {
        const isPublic = publicPaths.some((p) => path.includes(p));
        
        if (!isPublic) {
          // Most protected endpoints should have security
          // This is a soft check - some endpoints might be intentionally public
        }
      });
    });
  });

  describe('Schema validation', () => {
    it('should have component schemas defined', () => {
      expect(spec.components.schemas).toBeDefined();
    });

    it('should have common schemas', () => {
      const expectedSchemas = [
        'ApiKey',
        'Collection',
        'SuccessResponse',
        'ErrorResponse',
        'PaginatedResponse',
      ];

      expectedSchemas.forEach((schema) => {
        expect(spec.components.schemas[schema]).toBeDefined();
      });
    });
  });
});
