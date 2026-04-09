import { create } from 'zustand';
import { onboardingApi, OnboardingStatus } from '../api/onboarding.api';

interface OnboardingState {
  status: OnboardingStatus | null;
  isLoading: boolean;
  error: string | null;
  isInitialized: boolean;
  fetchStatus: () => Promise<void>;
  refreshStatus: () => Promise<void>;
  clearStatus: () => void;
}

export const useOnboardingStore = create<OnboardingState>((set, get) => ({
  status: null,
  isLoading: false,
  error: null,
  isInitialized: false,

  fetchStatus: async () => {
    // Prevent duplicate fetches while loading
    if (get().isLoading) {
      return;
    }

    // Skip if already initialized with data
    if (get().isInitialized && get().status) {
      return;
    }

    set({ isLoading: true, error: null });

    try {
      const status = await onboardingApi.getStatus();
      set({ status, isLoading: false, isInitialized: true });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load status';
      set({ error: message, isLoading: false, isInitialized: true });
    }
  },

  refreshStatus: async () => {
    set({ isLoading: true, error: null });
    try {
      const status = await onboardingApi.refreshStatus();
      set({ status, isLoading: false });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to refresh status';
      set({ error: message, isLoading: false });
    }
  },

  clearStatus: () => {
    set({ status: null, isLoading: false, error: null, isInitialized: false });
  },
}));
