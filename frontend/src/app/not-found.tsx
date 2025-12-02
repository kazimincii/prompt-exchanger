'use client';

import React from 'react';
import Link from 'next/link';
import { Home, ArrowLeft, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-surface-0 px-4">
      <div className="text-center max-w-md">
        {/* Illustration */}
        <div className="relative mb-8">
          <div className="text-[150px] font-bold text-accent/10 leading-none select-none">
            404
          </div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-24 h-24 rounded-full bg-accent/10 flex items-center justify-center">
              <Search className="w-12 h-12 text-accent" />
            </div>
          </div>
        </div>

        {/* Content */}
        <h1 className="text-2xl font-bold text-text-strong mb-3">
          Sayfa Bulunamadı
        </h1>
        <p className="text-text-muted mb-8">
          Aradığınız sayfa mevcut değil veya taşınmış olabilir. 
          URL&apos;yi kontrol edin veya ana sayfaya dönün.
        </p>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Button asChild>
            <Link href="/">
              <Home className="w-4 h-4 mr-2" />
              Ana Sayfa
            </Link>
          </Button>
          <Button variant="outline" onClick={() => window.history.back()}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Geri Dön
          </Button>
        </div>

        {/* Help Link */}
        <p className="mt-8 text-sm text-text-muted">
          Yardıma mı ihtiyacınız var?{' '}
          <Link href="/support" className="text-accent hover:underline">
            Destek ekibimizle iletişime geçin
          </Link>
        </p>
      </div>
    </div>
  );
}
