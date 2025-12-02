'use client';

import React, { useEffect } from 'react';
import { AlertTriangle, RefreshCw, Home, Copy, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function Error({ error, reset }: ErrorProps) {
  const [copied, setCopied] = React.useState(false);

  useEffect(() => {
    // Log error to monitoring service
    console.error('Application error:', error);
  }, [error]);

  const handleCopyError = () => {
    const errorInfo = `Error: ${error.message}\nDigest: ${error.digest || 'N/A'}\nTime: ${new Date().toISOString()}`;
    navigator.clipboard.writeText(errorInfo);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface-0 px-4">
      <div className="text-center max-w-md">
        {/* Illustration */}
        <div className="relative mb-8">
          <div className="text-[150px] font-bold text-danger/10 leading-none select-none">
            500
          </div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-24 h-24 rounded-full bg-danger/10 flex items-center justify-center">
              <AlertTriangle className="w-12 h-12 text-danger" />
            </div>
          </div>
        </div>

        {/* Content */}
        <h1 className="text-2xl font-bold text-text-strong mb-3">
          Bir Hata Oluştu
        </h1>
        <p className="text-text-muted mb-4">
          Üzgünüz, beklenmeyen bir hata oluştu. Lütfen tekrar deneyin veya 
          sorun devam ederse destek ekibimizle iletişime geçin.
        </p>

        {/* Error Details */}
        {error.digest && (
          <div className="mb-6 p-3 rounded-lg bg-surface-1 border border-border-subtle">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-text-muted">
                Hata Kodu: <code className="text-text-default">{error.digest}</code>
              </span>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 px-2"
                onClick={handleCopyError}
              >
                {copied ? (
                  <Check className="w-3.5 h-3.5 text-green-500" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </Button>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Button onClick={reset}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Tekrar Dene
          </Button>
          <Button variant="outline" asChild>
            <Link href="/">
              <Home className="w-4 h-4 mr-2" />
              Ana Sayfa
            </Link>
          </Button>
        </div>

        {/* Help Link */}
        <p className="mt-8 text-sm text-text-muted">
          Sorun devam ediyor mu?{' '}
          <Link href="/support" className="text-accent hover:underline">
            Destek ekibimizle iletişime geçin
          </Link>
        </p>
      </div>
    </div>
  );
}
