import { create } from 'zustand';
import { timeBlockApi } from '../api/timeblock.api';
import { TimeBlock } from '../models/timeblock.types';

interface TimeBlockState {
  blocks: TimeBlock[];
  isLoading: boolean;
  error: string | null;
  fetchByShift: (shiftId: number) => Promise<void>;
  fetchByStaff: (staffId: number) => Promise<void>;
  fetchByStaffAndDate: (staffId: number, date: string) => Promise<void>;
  clearBlocks: () => void;
  clearError: () => void;
}

export const useTimeBlockStore = create<TimeBlockState>((set) => ({
  blocks: [],
  isLoading: false,
  error: null,

  fetchByShift: async (shiftId: number) => {
    set({ isLoading: true, error: null });
    try {
      const blocks = await timeBlockApi.getByShift(shiftId);
      set({ blocks, isLoading: false });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load time blocks';
      set({ error: message, isLoading: false });
    }
  },

  fetchByStaff: async (staffId: number) => {
    set({ isLoading: true, error: null });
    try {
      const blocks = await timeBlockApi.getByStaff(staffId);
      set({ blocks, isLoading: false });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load time blocks';
      set({ error: message, isLoading: false });
    }
  },

  fetchByStaffAndDate: async (staffId: number, date: string) => {
    set({ isLoading: true, error: null });
    try {
      const blocks = await timeBlockApi.getByStaffAndDate(staffId, date);
      set({ blocks, isLoading: false });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load time blocks';
      set({ error: message, isLoading: false });
    }
  },

  clearBlocks: () => set({ blocks: [] }),
  clearError: () => set({ error: null }),
}));
