/**
 * ============================================
 * DASHBOARD DATA HOOK
 * ============================================
 * SWR-based dashboard data fetching with background refresh
 */

import { useState, useEffect } from 'react';
import useSWR from 'swr';
import { useToast } from '@/components/ui/use-toast';

interface DashboardData {
  credits: {
    balance: number;
    spent: number;
    earned: number;
  };
  generations: {
    total: number;
    successful: number;
    failed: number;
    successRate: number;
    byProvider: Record<string, number>;
    byType: Record<string, number>;
  };
  usage: {
    thisMonth: number;
    lastMonth: number;
    trend: 'up' | 'down' | 'stable';
  };
  templates: {
    total: number;
    public: number;
    recent: Array<{
      id: string;
      name: string;
      createdAt: string;
    }>;
  };
  activity: {
    lastLogin: string;
    totalLogins: number;
    accountAge: number;
  };
}

const fetcher = async (url: string) => {
  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem('token')}`,
    },
  });

  if (response.status === 401) {
    // Token expired, trigger refresh
    throw new Error('UNAUTHORIZED');
  }

  if (!response.ok) {
    throw new Error('Failed to fetch dashboard data');
  }

  return response.json();
};

export function useDashboard() {
  const { toast } = useToast();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const {
    data,
    error,
    isLoading,
    mutate,
  } = useSWR<DashboardData>('/api/dashboard', fetcher, {
    refreshInterval: 60000, // Refresh every 60 seconds
    revalidateOnFocus: true,
    revalidateOnReconnect: true,
    onError: (err) => {
      if (err.message === 'UNAUTHORIZED') {
        // Attempt token refresh
        refreshToken();
      } else {
        toast({
          title: 'Error loading dashboard',
          description: 'Failed to load dashboard data. Please try again.',
          variant: 'error',
        });
      }
    },
  });

  const refreshToken = async () => {
    try {
      const refreshToken = localStorage.getItem('refreshToken');
      const response = await fetch('/api/auth/refresh', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });

      if (response.ok) {
        const { token } = await response.json();
        localStorage.setItem('token', token);
        // Retry the dashboard fetch
        mutate();
      } else {
        // Refresh failed, redirect to login
        window.location.href = '/login';
      }
    } catch (error) {
      window.location.href = '/login';
    }
  };

  const refresh = async () => {
    setIsRefreshing(true);
    try {
      await mutate();
    } finally {
      setIsRefreshing(false);
    }
  };

  return {
    data,
    error,
    isLoading,
    isRefreshing,
    refresh,
  };
}
