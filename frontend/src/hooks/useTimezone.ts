'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';

// Common timezones
export const COMMON_TIMEZONES = [
  { value: 'Europe/Istanbul', label: 'İstanbul (GMT+3)' },
  { value: 'Europe/London', label: 'London (GMT+0)' },
  { value: 'Europe/Paris', label: 'Paris (GMT+1)' },
  { value: 'Europe/Berlin', label: 'Berlin (GMT+1)' },
  { value: 'America/New_York', label: 'New York (GMT-5)' },
  { value: 'America/Los_Angeles', label: 'Los Angeles (GMT-8)' },
  { value: 'Asia/Tokyo', label: 'Tokyo (GMT+9)' },
  { value: 'Asia/Shanghai', label: 'Shanghai (GMT+8)' },
  { value: 'Asia/Dubai', label: 'Dubai (GMT+4)' },
  { value: 'Australia/Sydney', label: 'Sydney (GMT+11)' },
];

interface UseTimezoneOptions {
  defaultTimezone?: string;
  persistKey?: string;
}

export function useTimezone(options: UseTimezoneOptions = {}) {
  const { 
    defaultTimezone, 
    persistKey = 'user-timezone' 
  } = options;

  // Get browser timezone
  const browserTimezone = useMemo(() => {
    if (typeof window === 'undefined') return 'UTC';
    return Intl.DateTimeFormat().resolvedOptions().timeZone;
  }, []);

  // Initialize timezone from localStorage or browser
  const [timezone, setTimezoneState] = useState<string>(() => {
    if (typeof window === 'undefined') return defaultTimezone || 'UTC';
    const stored = localStorage.getItem(persistKey);
    return stored || defaultTimezone || browserTimezone;
  });

  // Persist timezone changes
  const setTimezone = useCallback((tz: string) => {
    setTimezoneState(tz);
    if (typeof window !== 'undefined') {
      localStorage.setItem(persistKey, tz);
    }
  }, [persistKey]);

  // Format date in timezone
  const formatDate = useCallback((
    date: Date | string | number,
    options?: Intl.DateTimeFormatOptions
  ) => {
    const d = new Date(date);
    return new Intl.DateTimeFormat('tr-TR', {
      timeZone: timezone,
      ...options,
    }).format(d);
  }, [timezone]);

  // Format time in timezone
  const formatTime = useCallback((
    date: Date | string | number,
    options?: Intl.DateTimeFormatOptions
  ) => {
    const d = new Date(date);
    return new Intl.DateTimeFormat('tr-TR', {
      timeZone: timezone,
      hour: '2-digit',
      minute: '2-digit',
      ...options,
    }).format(d);
  }, [timezone]);

  // Format datetime in timezone
  const formatDateTime = useCallback((
    date: Date | string | number,
    options?: Intl.DateTimeFormatOptions
  ) => {
    const d = new Date(date);
    return new Intl.DateTimeFormat('tr-TR', {
      timeZone: timezone,
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      ...options,
    }).format(d);
  }, [timezone]);

  // Format relative time
  const formatRelative = useCallback((date: Date | string | number) => {
    const d = new Date(date);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHour = Math.floor(diffMin / 60);
    const diffDay = Math.floor(diffHour / 24);

    if (diffSec < 60) return 'Az önce';
    if (diffMin < 60) return `${diffMin} dakika önce`;
    if (diffHour < 24) return `${diffHour} saat önce`;
    if (diffDay < 7) return `${diffDay} gün önce`;
    
    return formatDate(d, { month: 'short', day: 'numeric' });
  }, [formatDate]);

  // Get timezone offset
  const getOffset = useCallback(() => {
    const now = new Date();
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      timeZoneName: 'shortOffset',
    });
    const parts = formatter.formatToParts(now);
    const offsetPart = parts.find(p => p.type === 'timeZoneName');
    return offsetPart?.value || 'UTC';
  }, [timezone]);

  // Convert to timezone
  const toTimezone = useCallback((date: Date | string | number) => {
    const d = new Date(date);
    return new Date(d.toLocaleString('en-US', { timeZone: timezone }));
  }, [timezone]);

  // Convert from timezone to UTC
  const toUTC = useCallback((date: Date | string | number) => {
    const d = new Date(date);
    const utcDate = new Date(d.toLocaleString('en-US', { timeZone: 'UTC' }));
    const tzDate = new Date(d.toLocaleString('en-US', { timeZone: timezone }));
    const diff = utcDate.getTime() - tzDate.getTime();
    return new Date(d.getTime() + diff);
  }, [timezone]);

  // Get start of day in timezone
  const startOfDay = useCallback((date?: Date | string | number) => {
    const d = date ? new Date(date) : new Date();
    const tzDate = toTimezone(d);
    tzDate.setHours(0, 0, 0, 0);
    return toUTC(tzDate);
  }, [toTimezone, toUTC]);

  // Get end of day in timezone
  const endOfDay = useCallback((date?: Date | string | number) => {
    const d = date ? new Date(date) : new Date();
    const tzDate = toTimezone(d);
    tzDate.setHours(23, 59, 59, 999);
    return toUTC(tzDate);
  }, [toTimezone, toUTC]);

  return {
    timezone,
    setTimezone,
    browserTimezone,
    formatDate,
    formatTime,
    formatDateTime,
    formatRelative,
    getOffset,
    toTimezone,
    toUTC,
    startOfDay,
    endOfDay,
    timezones: COMMON_TIMEZONES,
  };
}

export default useTimezone;
