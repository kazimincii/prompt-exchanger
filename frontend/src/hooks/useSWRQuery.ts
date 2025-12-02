'use client';

import useSWR, { SWRConfiguration, mutate } from 'swr';
import useSWRInfinite from 'swr/infinite';
import { useCallback, useMemo } from 'react';

// Generic fetcher
const fetcher = async (url: string) => {
  const res = await fetch(url);
  if (!res.ok) {
    const error = new Error('An error occurred while fetching the data.');
    throw error;
  }
  return res.json();
};

// SWR configuration defaults
const defaultConfig: SWRConfiguration = {
  revalidateOnFocus: true,
  revalidateOnReconnect: true,
  dedupingInterval: 2000,
  errorRetryCount: 3,
  errorRetryInterval: 5000,
};

// Dashboard data hook
export function useDashboardData(userId?: string) {
  const { data, error, isLoading, isValidating, mutate } = useSWR(
    userId ? `/api/dashboard/${userId}` : null,
    fetcher,
    {
      ...defaultConfig,
      refreshInterval: 30000, // Background refresh every 30s
      revalidateOnFocus: true,
    }
  );

  return {
    data,
    isLoading,
    isValidating,
    isError: !!error,
    error,
    refresh: mutate,
  };
}

// Dashboard stats hook
export function useDashboardStats() {
  const { data, error, isLoading, mutate } = useSWR(
    '/api/dashboard/stats',
    fetcher,
    {
      ...defaultConfig,
      refreshInterval: 60000, // Refresh every minute
    }
  );

  return {
    stats: data,
    isLoading,
    isError: !!error,
    refresh: mutate,
  };
}

// Recent activity hook
export function useRecentActivity(limit = 10) {
  const { data, error, isLoading, mutate } = useSWR(
    `/api/dashboard/activity?limit=${limit}`,
    fetcher,
    {
      ...defaultConfig,
      refreshInterval: 15000, // Refresh every 15s
    }
  );

  return {
    activities: data?.activities || [],
    isLoading,
    isError: !!error,
    refresh: mutate,
  };
}

// Usage stats hook with timezone support
export function useUsageStats(timezone?: string) {
  const tz = timezone || Intl.DateTimeFormat().resolvedOptions().timeZone;
  
  const { data, error, isLoading, mutate } = useSWR(
    `/api/dashboard/usage?timezone=${encodeURIComponent(tz)}`,
    fetcher,
    {
      ...defaultConfig,
      refreshInterval: 120000, // Refresh every 2 minutes
    }
  );

  return {
    usage: data,
    isLoading,
    isError: !!error,
    refresh: mutate,
    timezone: tz,
  };
}

// Infinite scroll hook for lists
export function useInfiniteList<T>(
  endpoint: string,
  pageSize = 20
) {
  const getKey = (pageIndex: number, previousPageData: any) => {
    if (previousPageData && !previousPageData.data?.length) return null;
    return `${endpoint}?page=${pageIndex + 1}&limit=${pageSize}`;
  };

  const { data, error, size, setSize, isLoading, isValidating, mutate } = useSWRInfinite(
    getKey,
    fetcher,
    {
      ...defaultConfig,
      revalidateFirstPage: false,
    }
  );

  const items = useMemo(() => {
    return data ? data.flatMap(page => page.data || []) : [];
  }, [data]);

  const isLoadingMore = isLoading || (size > 0 && data && typeof data[size - 1] === 'undefined');
  const isEmpty = data?.[0]?.data?.length === 0;
  const isReachingEnd = isEmpty || (data && data[data.length - 1]?.data?.length < pageSize);

  const loadMore = useCallback(() => {
    if (!isReachingEnd && !isLoadingMore) {
      setSize(size + 1);
    }
  }, [isReachingEnd, isLoadingMore, setSize, size]);

  return {
    items: items as T[],
    isLoading,
    isLoadingMore,
    isValidating,
    isEmpty,
    isReachingEnd,
    isError: !!error,
    error,
    loadMore,
    refresh: mutate,
    size,
    setSize,
  };
}

// Optimistic update helper
export function useOptimisticMutation<T>(
  key: string,
  mutationFn: (data: T) => Promise<any>
) {
  const optimisticUpdate = useCallback(
    async (newData: T, optimisticData?: any) => {
      // Optimistically update the cache
      if (optimisticData) {
        mutate(key, optimisticData, false);
      }

      try {
        const result = await mutationFn(newData);
        // Revalidate to get the actual data
        mutate(key);
        return result;
      } catch (error) {
        // Rollback on error
        mutate(key);
        throw error;
      }
    },
    [key, mutationFn]
  );

  return { mutate: optimisticUpdate };
}

// Background refresh hook
export function useBackgroundRefresh(
  key: string,
  interval: number = 30000,
  enabled: boolean = true
) {
  const { data, error, isLoading, mutate: refresh } = useSWR(
    enabled ? key : null,
    fetcher,
    {
      ...defaultConfig,
      refreshInterval: interval,
      refreshWhenHidden: false,
      refreshWhenOffline: false,
    }
  );

  return {
    data,
    isLoading,
    isError: !!error,
    refresh,
  };
}

// Prefetch helper
export function prefetchData(key: string) {
  return mutate(key, fetcher(key));
}

export default {
  useDashboardData,
  useDashboardStats,
  useRecentActivity,
  useUsageStats,
  useInfiniteList,
  useOptimisticMutation,
  useBackgroundRefresh,
  prefetchData,
};
