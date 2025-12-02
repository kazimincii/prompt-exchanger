'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { api } from '@/lib/api-client';
import { authApi } from '@/lib/api/auth';

interface User {
  id: string;
  email: string;
  username?: string;
  role: string;
  credits: number;
  twoFactorEnabled?: boolean;
}

interface TwoFactorPendingState {
  userId: string;
  email: string;
}

interface LoginResult {
  requiresTwoFactor?: boolean;
  userId?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  twoFactorPending: TwoFactorPendingState | null;
  login: (email: string, password: string) => Promise<LoginResult>;
  verifyTwoFactor: (token: string) => Promise<void>;
  cancelTwoFactor: () => void;
  logout: () => Promise<void>;
  register: (email: string, password: string, username?: string) => Promise<void>;
  updateUser: (data: Partial<User>) => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [twoFactorPending, setTwoFactorPending] = useState<TwoFactorPendingState | null>(null);

  useEffect(() => {
    // Check for stored token on mount - use accessToken as primary
    const storedToken = localStorage.getItem('accessToken');
    const storedUser = localStorage.getItem('user');

    if (storedToken && storedUser) {
      setToken(storedToken);
      try {
        setUser(JSON.parse(storedUser));
      } catch {
        // Invalid stored user - clear everything
        localStorage.removeItem('user');
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
      }
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string): Promise<LoginResult> => {
    try {
      const { data } = await api.auth.login({ email, password });

      // Check if 2FA is required
      if (data.requiresTwoFactor) {
        setTwoFactorPending({
          userId: data.userId,
          email: email,
        });
        return { requiresTwoFactor: true, userId: data.userId };
      }

      setToken(data.accessToken);
      setUser(data.user);

      // Store tokens - accessToken is primary
      localStorage.setItem('accessToken', data.accessToken);
      if (data.refreshToken) {
        localStorage.setItem('refreshToken', data.refreshToken);
      }
      localStorage.setItem('user', JSON.stringify(data.user));
      
      return { requiresTwoFactor: false };
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Login failed');
    }
  };

  const verifyTwoFactor = async (twoFactorToken: string) => {
    if (!twoFactorPending) {
      throw new Error('No 2FA verification pending');
    }

    try {
      const { data } = await api.auth.verifyTwoFactor({
        userId: twoFactorPending.userId,
        token: twoFactorToken,
      });

      setToken(data.accessToken);
      setUser(data.user);
      setTwoFactorPending(null);

      // Store tokens
      localStorage.setItem('accessToken', data.accessToken);
      if (data.refreshToken) {
        localStorage.setItem('refreshToken', data.refreshToken);
      }
      localStorage.setItem('user', JSON.stringify(data.user));
    } catch (error: any) {
      throw new Error(error.response?.data?.message || '2FA verification failed');
    }
  };

  const cancelTwoFactor = () => {
    setTwoFactorPending(null);
  };

  const register = async (email: string, password: string, username?: string) => {
    try {
      const { data } = await api.auth.register({ email, password, name: username });

      setToken(data.accessToken);
      setUser(data.user);

      // Store tokens - accessToken is primary
      localStorage.setItem('accessToken', data.accessToken);
      if (data.refreshToken) {
        localStorage.setItem('refreshToken', data.refreshToken);
      }
      localStorage.setItem('user', JSON.stringify(data.user));
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Registration failed');
    }
  };

  const logout = async () => {
    try {
      await api.auth.logout();
    } catch (error) {
      console.error('Logout failed:', error);
    } finally {
      // Always clear state and storage, even if API call fails
      setToken(null);
      setUser(null);
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
      localStorage.removeItem('rememberMe');

      // Clear any other auth-related storage
      localStorage.removeItem('auth-storage');
    }
  };

  const updateUser = (data: Partial<User>) => {
    if (user) {
      const updatedUser = { ...user, ...data };
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
    }
  };

  const refreshUser = useCallback(async () => {
    try {
      const userData = await authApi.me();
      setUser(userData as any);
      localStorage.setItem('user', JSON.stringify(userData));
    } catch (error) {
      console.error('Failed to refresh user:', error);
      // If refresh fails, clear auth state
      setToken(null);
      setUser(null);
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token,
        isLoading,
        twoFactorPending,
        login,
        verifyTwoFactor,
        cancelTwoFactor,
        logout,
        register,
        updateUser,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
