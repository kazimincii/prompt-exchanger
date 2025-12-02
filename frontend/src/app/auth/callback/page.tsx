'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

/**
 * OAuth Callback Handler
 *
 * This page handles the OAuth callback from Google/GitHub authentication.
 * The backend should redirect here with tokens in the URL or as query parameters.
 */
export default function AuthCallbackPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(true);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const handleCallback = async () => {
      try {
        // Get tokens and user data from query parameters
        const accessToken = searchParams.get('accessToken') || searchParams.get('access_token');
        const refreshToken = searchParams.get('refreshToken') || searchParams.get('refresh_token');
        const userDataParam = searchParams.get('user');
        const errorParam = searchParams.get('error');
        const redirectTo = searchParams.get('redirect') || '/';

        // Check for error from OAuth provider
        if (errorParam) {
          setError(decodeURIComponent(errorParam));
          setIsProcessing(false);
          setTimeout(() => {
            router.push('/login');
          }, 3000);
          return;
        }

        // Validate required data
        if (!accessToken || !userDataParam) {
          setError('Invalid authentication response. Missing credentials.');
          setIsProcessing(false);
          setTimeout(() => {
            router.push('/login');
          }, 3000);
          return;
        }

        // Parse user data
        let userData;
        try {
          userData = JSON.parse(decodeURIComponent(userDataParam));
        } catch (parseError) {
          console.error('Failed to parse user data:', parseError);
          setError('Invalid user data received.');
          setIsProcessing(false);
          setTimeout(() => {
            router.push('/login');
          }, 3000);
          return;
        }

        // Store tokens in localStorage
        localStorage.setItem('accessToken', accessToken);
        if (refreshToken) {
          localStorage.setItem('refreshToken', refreshToken);
        }
        localStorage.setItem('user', JSON.stringify(userData));

        // Mark as successful
        setIsProcessing(false);
        setSuccess(true);

        // Redirect to intended destination (with page reload to update auth context)
        setTimeout(() => {
          window.location.href = redirectTo;
        }, 1000);
      } catch (err) {
        console.error('OAuth callback error:', err);
        setError('An unexpected error occurred during authentication.');
        setIsProcessing(false);
        setTimeout(() => {
          router.push('/login');
        }, 3000);
      }
    };

    handleCallback();
  }, [searchParams, router]);

  return (
    <div className="min-h-screen bg-[#09090b] flex items-center justify-center">
      <div className="max-w-md w-full p-8">
        <div className="text-center">
          {isProcessing && !error && (
            <>
              <div className="w-16 h-16 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-white mb-2">
                Completing authentication...
              </h2>
              <p className="text-zinc-400">
                Please wait while we log you in.
              </p>
            </>
          )}

          {error && (
            <>
              <div className="w-16 h-16 rounded-full bg-red-500/20 flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-8 h-8 text-red-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </div>
              <h2 className="text-xl font-semibold text-white mb-2">
                Authentication Failed
              </h2>
              <p className="text-red-400 mb-4">{error}</p>
              <p className="text-zinc-500 text-sm">
                Redirecting to login page...
              </p>
            </>
          )}

          {success && (
            <>
              <div className="w-16 h-16 rounded-full bg-emerald-500/20 flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-8 h-8 text-emerald-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
              <h2 className="text-xl font-semibold text-white mb-2">
                Authentication Successful!
              </h2>
              <p className="text-zinc-400">
                Redirecting you now...
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
