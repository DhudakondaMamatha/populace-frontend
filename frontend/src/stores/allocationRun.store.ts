import { create } from 'zustand';
import { allocationRunApi } from '../api/allocationRun.api';
import { AllocationRun, AllocationRunFilters } from '../models/allocationRun.types';

interface AllocationRunState {
  runs: AllocationRun[];
  selectedRun: AllocationRun | null;
  isLoading: boolean;
  error: string | null;
  filters: AllocationRunFilters;
  fetchRuns: (filters?: AllocationRunFilters) => Promise<void>;
  fetchRunById: (id: number) => Promise<void>;
  setFilters: (filters: AllocationRunFilters) => void;
  selectRun: (run: AllocationRun | null) => void;
  clearError: () => void;
}

const DEFAULT_FILTERS: AllocationRunFilters = {};

export const useAllocationRunStore = create<AllocationRunState>((set, get) => ({
  runs: [],
  selectedRun: null,
  isLoading: false,
  error: null,
  filters: DEFAULT_FILTERS,

  fetchRuns: async (filters?: AllocationRunFilters) => {
    const activeFilters = filters || get().filters;
    set({ isLoading: true, error: null });
    try {
      const runs = await allocationRunApi.getAll(activeFilters);
      set({ runs, isLoading: false });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load allocation runs';
      set({ error: message, isLoading: false });
    }
  },

  fetchRunById: async (id: number) => {
    set({ isLoading: true, error: null });
    try {
      const run = await allocationRunApi.getById(id);
      set({ selectedRun: run, isLoading: false });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load allocation run';
      set({ error: message, isLoading: false });
    }
  },

  setFilters: (filters: AllocationRunFilters) => {
    set({ filters });
  },

  selectRun: (run: AllocationRun | null) => {
    set({ selectedRun: run });
  },

  clearError: () => set({ error: null }),
}));
