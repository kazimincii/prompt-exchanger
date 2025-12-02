import { create } from "zustand";
import { persist } from "zustand/middleware";
import { authApi } from "@/lib/api/auth";
import type { AuthResponse } from "@/lib/api/auth";

// ═══════════════════════════════════════════════════════════════════
// AUTH STORE - User Authentication System (Real API Integration)
// ═══════════════════════════════════════════════════════════════════

export interface User {
  id: string;
  email: string;
  name: string;
  username?: string;
  avatar?: string;
  role: "user" | "admin";
  credits?: number;
  createdAt: string;
  promptCount?: number;
  templateCount?: number;
  favoriteCount?: number;
}

interface AuthStore {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;

  // Actions
  login: (email: string, password: string, rememberMe?: boolean) => Promise<boolean>;
  register: (name: string, email: string, password: string, username?: string) => Promise<boolean>;
  logout: () => Promise<void>;
  updateProfile: (updates: Partial<User>) => void;
  clearError: () => void;
  fetchCurrentUser: () => Promise<void>;

  // Stats
  incrementPromptCount: () => void;
  incrementTemplateCount: () => void;
  incrementFavoriteCount: () => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      login: async (email: string, password: string, rememberMe = false) => {
        set({ isLoading: true, error: null });

        try {
          const response = await authApi.login({ email, password, rememberMe });

          if (response.success && response.data) {
            const user: User = {
              id: response.data.user.id,
              email: response.data.user.email,
              name: response.data.user.name || response.data.user.username,
              username: response.data.user.username,
              avatar: response.data.user.avatar,
              role: response.data.user.role as "user" | "admin",
              credits: response.data.user.credits,
              createdAt: response.data.user.createdAt,
            };

            set({
              user,
              isAuthenticated: true,
              isLoading: false,
              error: null,
            });

            // Store user in localStorage
            localStorage.setItem('user', JSON.stringify(user));

            return true;
          }

          set({ isLoading: false, error: "Login failed" });
          return false;
        } catch (err: any) {
          const errorMessage = err.response?.data?.message || err.message || "Login failed";
          set({
            isLoading: false,
            error: errorMessage
          });
          return false;
        }
      },

      register: async (name: string, email: string, password: string, username?: string) => {
        set({ isLoading: true, error: null });

        try {
          const response = await authApi.register({
            email,
            password,
            name,
            username: username || email.split('@')[0]
          });

          if (response.success && response.data) {
            const user: User = {
              id: response.data.user.id,
              email: response.data.user.email,
              name: response.data.user.name || response.data.user.username,
              username: response.data.user.username,
              avatar: response.data.user.avatar,
              role: response.data.user.role as "user" | "admin",
              credits: response.data.user.credits,
              createdAt: response.data.user.createdAt,
            };

            set({
              user,
              isAuthenticated: true,
              isLoading: false,
              error: null,
            });

            // Store user in localStorage
            localStorage.setItem('user', JSON.stringify(user));

            return true;
          }

          set({ isLoading: false, error: "Registration failed" });
          return false;
        } catch (err: any) {
          const errorMessage = err.response?.data?.message || err.message || "Registration failed";
          set({
            isLoading: false,
            error: errorMessage
          });
          return false;
        }
      },

      logout: async () => {
        try {
          await authApi.logout();
        } catch (error) {
          console.error('Logout error:', error);
        }

        // Clear all auth data
        set({
          user: null,
          isAuthenticated: false,
          error: null,
        });

        // Clear localStorage
        localStorage.removeItem('user');
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('token');
        localStorage.removeItem('rememberMe');
      },

      fetchCurrentUser: async () => {
        set({ isLoading: true, error: null });

        try {
          const userData = await authApi.me();

          const user: User = {
            id: userData.id,
            email: userData.email,
            name: userData.name || userData.username,
            username: userData.username,
            avatar: userData.avatar,
            role: userData.role as "user" | "admin",
            credits: userData.credits,
            createdAt: userData.createdAt,
          };

          set({
            user,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          });

          // Store user in localStorage
          localStorage.setItem('user', JSON.stringify(user));
        } catch (err: any) {
          set({
            isLoading: false,
            error: err.message || "Failed to fetch user"
          });
        }
      },

      updateProfile: (updates: Partial<User>) => {
        const currentUser = get().user;
        if (!currentUser) return;

        const updatedUser = { ...currentUser, ...updates };

        set({ user: updatedUser });

        // Update localStorage
        localStorage.setItem('user', JSON.stringify(updatedUser));
      },

      clearError: () => set({ error: null }),

      incrementPromptCount: () => {
        const currentUser = get().user;
        if (!currentUser) return;

        const updatedUser = {
          ...currentUser,
          promptCount: (currentUser.promptCount || 0) + 1
        };

        set({ user: updatedUser });
        localStorage.setItem('user', JSON.stringify(updatedUser));
      },

      incrementTemplateCount: () => {
        const currentUser = get().user;
        if (!currentUser) return;

        const updatedUser = {
          ...currentUser,
          templateCount: (currentUser.templateCount || 0) + 1
        };

        set({ user: updatedUser });
        localStorage.setItem('user', JSON.stringify(updatedUser));
      },

      incrementFavoriteCount: () => {
        const currentUser = get().user;
        if (!currentUser) return;

        const updatedUser = {
          ...currentUser,
          favoriteCount: (currentUser.favoriteCount || 0) + 1
        };

        set({ user: updatedUser });
        localStorage.setItem('user', JSON.stringify(updatedUser));
      },
    }),
    {
      name: "auth-storage",
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

// ═══════════════════════════════════════════════════════════════════
// ADMIN STORE - Admin Operations (Real API Integration)
// ═══════════════════════════════════════════════════════════════════

export interface AdminStats {
  totalUsers: number;
  totalPrompts: number;
  totalTemplates: number;
  dailyActiveUsers: number;
  weeklyGrowth: {
    users: number;
    prompts: number;
    templates: number;
  };
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  username?: string;
  role: "user" | "admin" | "premium";
  promptCount: number;
  templateCount: number;
  createdAt: string;
  lastActive?: string;
  status: "active" | "inactive" | "banned";
}

export interface AdminTemplate {
  id: string;
  name: string;
  category: string;
  author: string;
  uses: number;
  createdAt: string;
  status: "published" | "draft" | "archived";
}

interface AdminStore {
  stats: AdminStats | null;
  users: AdminUser[];
  templates: AdminTemplate[];
  isLoading: boolean;
  error: string | null;

  // Actions
  fetchStats: () => Promise<void>;
  fetchUsers: () => Promise<void>;
  fetchTemplates: () => Promise<void>;
  updateUserStatus: (userId: string, status: AdminUser["status"]) => Promise<void>;
  updateUserRole: (userId: string, role: AdminUser["role"]) => Promise<void>;
  deleteUser: (userId: string) => Promise<void>;
  updateTemplateStatus: (templateId: string, status: AdminTemplate["status"]) => Promise<void>;
  deleteTemplate: (templateId: string) => Promise<void>;
  clearError: () => void;
}

export const useAdminStore = create<AdminStore>()((set, get) => ({
  stats: null,
  users: [],
  templates: [],
  isLoading: false,
  error: null,

  fetchStats: async () => {
    set({ isLoading: true, error: null });

    try {
      const { adminApi } = await import('@/lib/api/admin');
      const response = await adminApi.getStats();

      set({
        stats: response.data,
        isLoading: false
      });
    } catch (err: any) {
      console.error('Failed to fetch admin stats:', err);
      set({
        error: err.message || "Failed to fetch stats",
        isLoading: false
      });
    }
  },

  fetchUsers: async () => {
    set({ isLoading: true, error: null });

    try {
      const { adminApi } = await import('@/lib/api/admin');
      const response = await adminApi.getUsers({ limit: 100 });

      set({
        users: response.data,
        isLoading: false
      });
    } catch (err: any) {
      console.error('Failed to fetch admin users:', err);
      set({
        error: err.message || "Failed to fetch users",
        isLoading: false
      });
    }
  },

  fetchTemplates: async () => {
    set({ isLoading: true, error: null });

    try {
      // TODO: Replace with actual API call when backend endpoint is ready
      // const response = await apiClient.get('/admin/templates');
      // set({ templates: response.data, isLoading: false });

      // Temporary placeholder - remove when API is implemented
      console.warn('Admin templates API not yet implemented');
      set({ templates: [], isLoading: false });
    } catch (err: any) {
      set({
        error: err.message || "Failed to fetch templates",
        isLoading: false
      });
    }
  },

  updateUserStatus: async (userId: string, status: AdminUser["status"]) => {
    try {
      // TODO: Replace with actual API call when backend endpoint is ready
      // await apiClient.patch(`/admin/users/${userId}/status`, { status });

      // Optimistic update
      set((state) => ({
        users: state.users.map((u) =>
          u.id === userId ? { ...u, status } : u
        ),
      }));
    } catch (err: any) {
      set({ error: err.message || "Failed to update user status" });
    }
  },

  updateUserRole: async (userId: string, role: AdminUser["role"]) => {
    try {
      // TODO: Replace with actual API call when backend endpoint is ready
      // await apiClient.patch(`/admin/users/${userId}/role`, { role });

      // Optimistic update
      set((state) => ({
        users: state.users.map((u) =>
          u.id === userId ? { ...u, role } : u
        ),
      }));
    } catch (err: any) {
      set({ error: err.message || "Failed to update user role" });
    }
  },

  deleteUser: async (userId: string) => {
    try {
      // TODO: Replace with actual API call when backend endpoint is ready
      // await apiClient.delete(`/admin/users/${userId}`);

      // Optimistic update
      set((state) => ({
        users: state.users.filter((u) => u.id !== userId),
      }));
    } catch (err: any) {
      set({ error: err.message || "Failed to delete user" });
    }
  },

  updateTemplateStatus: async (templateId: string, status: AdminTemplate["status"]) => {
    try {
      // TODO: Replace with actual API call when backend endpoint is ready
      // await apiClient.patch(`/admin/templates/${templateId}/status`, { status });

      // Optimistic update
      set((state) => ({
        templates: state.templates.map((t) =>
          t.id === templateId ? { ...t, status } : t
        ),
      }));
    } catch (err: any) {
      set({ error: err.message || "Failed to update template status" });
    }
  },

  deleteTemplate: async (templateId: string) => {
    try {
      // TODO: Replace with actual API call when backend endpoint is ready
      // await apiClient.delete(`/admin/templates/${templateId}`);

      // Optimistic update
      set((state) => ({
        templates: state.templates.filter((t) => t.id !== templateId),
      }));
    } catch (err: any) {
      set({ error: err.message || "Failed to delete template" });
    }
  },

  clearError: () => set({ error: null }),
}));
