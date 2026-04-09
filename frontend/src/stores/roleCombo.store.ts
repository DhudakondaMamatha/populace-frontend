import { create } from 'zustand';
import { roleComboApi } from '../api/roleCombo.api';
import { RoleCombo, RoleComboCreateRequest } from '../models/roleCombo.types';

interface RoleComboState {
  combos: RoleCombo[];
  isLoading: boolean;
  error: string | null;
  fetchCombos: () => Promise<void>;
  createCombo: (data: RoleComboCreateRequest) => Promise<RoleCombo>;
  updateCombo: (id: number, data: RoleComboCreateRequest) => Promise<RoleCombo>;
  deleteCombo: (id: number) => Promise<void>;
  clearError: () => void;
}

export const useRoleComboStore = create<RoleComboState>((set) => ({
  combos: [],
  isLoading: false,
  error: null,

  fetchCombos: async () => {
    set({ isLoading: true, error: null });
    try {
      const combos = await roleComboApi.getAll();
      set({ combos, isLoading: false });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to load role combos';
      set({ error: message, isLoading: false });
    }
  },

  createCombo: async (data: RoleComboCreateRequest) => {
    const combo = await roleComboApi.create(data);
    set((state) => ({ combos: [...state.combos, combo] }));
    return combo;
  },

  updateCombo: async (id: number, data: RoleComboCreateRequest) => {
    const updated = await roleComboApi.update(id, data);
    set((state) => ({
      combos: state.combos.map((c) => (c.id === id ? updated : c)),
    }));
    return updated;
  },

  deleteCombo: async (id: number) => {
    await roleComboApi.delete(id);
    set((state) => ({
      combos: state.combos.map((c) =>
        c.id === id ? { ...c, active: false } : c
      ),
    }));
  },

  clearError: () => set({ error: null }),
}));
