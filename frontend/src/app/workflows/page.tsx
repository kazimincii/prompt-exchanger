'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/api-client';
import { useToast } from '@/components/ui/toaster';
import { useProtectedRoute } from '@/hooks/useProtectedRoute';
import { PageLayout } from '@/components/layout';
import Link from 'next/link';

interface Workflow {
  id: string;
  name: string;
  description?: string;
  steps: any[];
  isPublic: boolean;
  views: number;
  createdAt: string;
}

export default function WorkflowsPage() {
  // Protect this route - require authentication
  const { isLoading: authLoading } = useProtectedRoute({ requireAuth: true });
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const fetchWorkflows = async () => {
      try {
        const response = await api.workflows.list();
        const data = response.data as { data?: Workflow[] };
        setWorkflows(data?.data || []);
      } catch (error) {
        console.error('Failed to fetch workflows:', error);
        toast({ title: 'Error', description: 'Failed to fetch workflows', variant: 'error' });
      } finally {
        setLoading(false);
      }
    };
    fetchWorkflows();
  }, [toast]);

  // Show loading while auth or workflows are loading
  if (authLoading || loading) {
    return (
      <PageLayout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin w-12 h-12 border-4 border-brand-primary border-t-transparent rounded-full" />
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout>
      <section className="w-full px-6 py-10">
        <div className="max-w-7xl mx-auto glass rounded-3xl border border-white/10 shadow-[0_25px_80px_rgba(0,0,0,0.65)] p-8 space-y-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-primary mb-2">My Workflows</h1>
            <p className="text-secondary">Record and share your creative processes</p>
          </div>
          <Link href="/workflows/new" className="px-4 py-2 bg-brand-primary text-white rounded-lg hover:opacity-90 transition">
            Create Workflow
          </Link>
        </div>

        {workflows.length === 0 ? (
          <div className="text-center py-12 bg-secondary rounded-lg">
            <p className="text-secondary mb-4">You haven't created any workflows yet</p>
            <Link href="/workflows/new" className="px-4 py-2 bg-brand-primary text-white rounded-lg hover:opacity-90 transition inline-block">
              Create Your First Workflow
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {workflows.map((workflow) => (
              <Link
                key={workflow.id}
                href={`/workflows/${workflow.id}`}
                className="p-4 bg-primary rounded-lg border border-primary hover:shadow-lg transition"
              >
                <h3 className="font-semibold text-lg text-primary mb-2">{workflow.name}</h3>
                {workflow.description && (
                  <p className="text-sm text-secondary mb-3">{workflow.description}</p>
                )}
                <div className="flex items-center justify-between text-xs text-tertiary">
                  <span>{workflow.steps.length} steps</span>
                  <span>{workflow.views} views</span>
                </div>
                {workflow.isPublic && (
                  <div className="mt-2">
                    <span className="text-xs bg-brand-primary/20 text-brand-primary px-2 py-1 rounded">
                      Public
                    </span>
                  </div>
                )}
              </Link>
            ))}
          </div>
        )}
        </div>
      </section>
    </PageLayout>
  );
}
