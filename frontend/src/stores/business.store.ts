import { create } from 'zustand';
import { businessApi } from '../api/business.api';
import { BusinessSettings, BusinessSettingsUpdateRequest, AllocationRule, AllocationRulesUpdateRequest } from '../models/business.types';

interface BusinessState {
  settings: BusinessSettings | null;
  allocationRules: AllocationRule[];
  isLoading: boolean;
  error: string | null;
  fetchSettings: () => Promise<void>;
  updateSettings: (data: BusinessSettingsUpdateRequest) => Promise<BusinessSettings>;
  fetchAllocationRules: () => Promise<void>;
  updateAllocationRules: (data: AllocationRulesUpdateRequest) => Promise<AllocationRule[]>;
  clearError: () => void;
}

export const useBusinessStore = create<BusinessState>((set) => ({
  settings: null,
  allocationRules: [],
  isLoading: false,
  error: null,

  fetchSettings: async () => {
    set({ isLoading: true, error: null });
    try {
      const settings = await businessApi.getSettings();
      set({ settings, isLoading: false });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load business settings';
      set({ error: message, isLoading: false });
    }
  },

  updateSettings: async (data: BusinessSettingsUpdateRequest) => {
    set({ isLoading: true, error: null });
    try {
      const settings = await businessApi.updateSettings(data);
      set({ settings, isLoading: false });
      return settings;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update settings';
      set({ error: message, isLoading: false });
      throw err;
    }
  },

  fetchAllocationRules: async () => {
    try {
      const allocationRules = await businessApi.getAllocationRules();
      set({ allocationRules });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load allocation rules';
      set({ error: message });
    }
  },

  updateAllocationRules: async (data: AllocationRulesUpdateRequest) => {
    try {
      const allocationRules = await businessApi.updateAllocationRules(data);
      set({ allocationRules });
      return allocationRules;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update allocation rules';
      set({ error: message });
      throw err;
    }
  },

  clearError: () => set({ error: null }),
}));
