'use client';

import { BatchGenerator } from '@/components/BatchGeneration/BatchGenerator';
import { useProtectedRoute } from '@/hooks/useProtectedRoute';
import { PageLayout } from '@/components/layout';

export default function BatchGenerationPage() {
  // Protect this route - require authentication
  const { isLoading } = useProtectedRoute({ requireAuth: true });

  // Show loading state while checking auth
  if (isLoading) {
    return (
      <PageLayout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-primary"></div>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout>
      <section className="w-full px-6 py-10">
        <div className="max-w-6xl mx-auto glass rounded-3xl border border-white/10 shadow-[0_25px_80px_rgba(0,0,0,0.65)] p-8">
          <BatchGenerator />
        </div>
      </section>
    </PageLayout>
  );
}
