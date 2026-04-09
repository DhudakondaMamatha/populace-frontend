import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import axios from 'axios';
import { apiClient } from '../api/client';
import { ENDPOINTS } from '../api/endpoints';
import { User, LoginRequest, LoginResponse } from '../models/auth.types';
import { useOnboardingStore } from './onboarding.store';
import { useNavigationStore } from './navigation.store';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  hasHydrated: boolean;
  error: string | null;
  // Impersonation state
  originalToken: string | null;
  originalUser: User | null;
  isImpersonating: boolean;
  impersonatedBusinessName: string | null;
  login: (credentials: LoginRequest) => Promise<void>;
  logout: () => void;
  checkAuth: () => Promise<void>;
  clearError: () => void;
  setHydrated: () => void;
  startImpersonation: (token: string, businessId: number, businessName: string) => void;
  exitImpersonation: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      hasHydrated: false,
      error: null,
      originalToken: null,
      originalUser: null,
      isImpersonating: false,
      impersonatedBusinessName: null,

      login: async (credentials: LoginRequest) => {
        set({ isLoading: true, error: null });
        try {
          const response = await apiClient.post<LoginResponse>(
            ENDPOINTS.AUTH.LOGIN,
            credentials
          );
          const { token, user } = response.data;
          localStorage.setItem('auth_token', token);
          set({ user, token, isAuthenticated: true, isLoading: false });
        } catch (err: unknown) {
          let message = 'Login failed';
          if (axios.isAxiosError(err)) {
            if (err.code === 'ECONNABORTED') {
              message = 'Request timed out. Please try again.';
            } else if (err.code === 'ERR_NETWORK') {
              message = 'Network error. Please check your connection.';
            } else if (err.response?.data?.message) {
              message = err.response.data.message;
            } else if (err.response?.data?.error) {
              message = err.response.data.error;
            } else if (err.response?.status === 401) {
              message = 'Invalid email or password';
            } else if (err.response?.status === 500) {
              message = 'Server error. Please try again later.';
            }
          } else if (err instanceof Error) {
            message = err.message;
          }
          set({ error: message, isLoading: false });
          throw err;
        }
      },

      logout: () => {
        localStorage.removeItem('auth_token');
        useOnboardingStore.getState().clearStatus();
        useNavigationStore.getState().clearNavigation();
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          originalToken: null,
          originalUser: null,
          isImpersonating: false,
          impersonatedBusinessName: null,
        });
      },

      checkAuth: async () => {
        const token = localStorage.getItem('auth_token');
        if (!token) {
          set({ isAuthenticated: false, isLoading: false });
          return;
        }

        set({ isLoading: true });
        try {
          const response = await apiClient.get<User>(ENDPOINTS.AUTH.ME);
          set({ user: response.data, token, isAuthenticated: true, isLoading: false });
        } catch {
          localStorage.removeItem('auth_token');
          set({ user: null, token: null, isAuthenticated: false, isLoading: false });
        }
      },

      clearError: () => set({ error: null }),

      setHydrated: () => set({ hasHydrated: true }),

      startImpersonation: (token: string, _businessId: number, businessName: string) => {
        const state = get();
        // Save current token and user before swapping
        localStorage.setItem('auth_token', token);
        set({
          originalToken: state.token,
          originalUser: state.user,
          token,
          isImpersonating: true,
          impersonatedBusinessName: businessName,
          // Clear the user so checkAuth will reload with impersonation context
          user: null,
        });
      },

      exitImpersonation: () => {
        const state = get();
        if (state.originalToken) {
          localStorage.setItem('auth_token', state.originalToken);
          set({
            token: state.originalToken,
            user: state.originalUser,
            isAuthenticated: true,
            originalToken: null,
            originalUser: null,
            isImpersonating: false,
            impersonatedBusinessName: null,
          });
        }
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        token: state.token,
        originalToken: state.originalToken,
        originalUser: state.originalUser,
        isImpersonating: state.isImpersonating,
        impersonatedBusinessName: state.impersonatedBusinessName,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated();
      },
    }
  )
);
