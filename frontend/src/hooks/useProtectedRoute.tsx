'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';

interface UseProtectedRouteOptions {
  /**
   * If true, requires authentication. Redirects to /login if not authenticated.
   */
  requireAuth?: boolean;

  /**
   * If true, requires admin role. Redirects to / if not admin.
   */
  requireAdmin?: boolean;

  /**
   * Custom redirect path instead of default /login
   */
  redirectTo?: string;

  /**
   * If true, will redirect authenticated users away from this page (e.g., login page)
   */
  redirectIfAuthenticated?: boolean;

  /**
   * Where to redirect authenticated users (when redirectIfAuthenticated is true)
   */
  authenticatedRedirect?: string;
}

/**
 * Hook to protect routes with authentication and role-based access control
 *
 * @example
 * // Require authentication
 * useProtectedRoute({ requireAuth: true });
 *
 * @example
 * // Require admin role
 * useProtectedRoute({ requireAuth: true, requireAdmin: true });
 *
 * @example
 * // Redirect authenticated users (for login/register pages)
 * useProtectedRoute({ redirectIfAuthenticated: true, authenticatedRedirect: '/dashboard' });
 */
export function useProtectedRoute(options: UseProtectedRouteOptions = {}) {
  const {
    requireAuth = false,
    requireAdmin = false,
    redirectTo,
    redirectIfAuthenticated = false,
    authenticatedRedirect = '/',
  } = options;

  const { user, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // Don't redirect while loading
    if (isLoading) return;

    // Redirect authenticated users away from auth pages (login, register)
    if (redirectIfAuthenticated && isAuthenticated) {
      router.push(authenticatedRedirect);
      return;
    }

    // Require authentication
    if (requireAuth && !isAuthenticated) {
      const redirect = encodeURIComponent(pathname || '/');
      const loginPath = redirectTo || `/login?redirect=${redirect}`;
      router.push(loginPath);
      return;
    }

    // Require admin role
    if (requireAdmin && (!user || user.role !== 'admin')) {
      // If not authenticated, redirect to login
      if (!isAuthenticated) {
        const redirect = encodeURIComponent(pathname || '/');
        router.push(`/login?redirect=${redirect}`);
        return;
      }

      // If authenticated but not admin, redirect to home
      router.push('/');
      return;
    }
  }, [
    isLoading,
    isAuthenticated,
    user,
    requireAuth,
    requireAdmin,
    redirectIfAuthenticated,
    authenticatedRedirect,
    redirectTo,
    pathname,
    router,
  ]);

  return {
    isLoading,
    isAuthenticated,
    user,
    isAuthorized: requireAdmin ? user?.role === 'admin' : isAuthenticated,
  };
}

/**
 * Higher-Order Component to protect routes
 *
 * @example
 * export default withProtectedRoute(MyComponent, { requireAuth: true });
 */
export function withProtectedRoute<P extends object>(
  Component: React.ComponentType<P>,
  options: UseProtectedRouteOptions = {}
) {
  return function ProtectedRoute(props: P) {
    const { isLoading, isAuthorized } = useProtectedRoute(options);

    // Show loading state
    if (isLoading) {
      return (
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 dark:border-white"></div>
        </div>
      );
    }

    // Don't render if not authorized (redirect will happen)
    if (options.requireAuth && !isAuthorized) {
      return null;
    }

    return <Component {...props} />;
  };
}
