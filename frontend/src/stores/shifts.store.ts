import { create } from 'zustand';
import { apiClient } from '../api/client';
import { ENDPOINTS } from '../api/endpoints';
import { Shift, ShiftCreateRequest, BulkShiftCreateRequest, BulkShiftCreateResponse, BulkShiftUpdateRequest, BulkShiftUpdateResponse } from '../models/shift.types';
import { format, addDays } from 'date-fns';

export interface ShiftFilters {
  startDate: string;
  endDate: string;
  // Single select (for ShiftsPage backward compatibility)
  siteId?: string;
  roleId?: string;
  status?: string;
  // Multi-select (for AllocationPage)
  siteIds?: number[];
  roleIds?: number[];
  statuses?: string[];
  excludeCancelled?: boolean;
}

interface ShiftsState {
  shifts: Shift[];
  unfilledShifts: Shift[];
  selectedShift: Shift | null;
  isLoading: boolean;
  error: string | null;
  filters: ShiftFilters;
  fetchShifts: (filters?: ShiftFilters) => Promise<void>;
  fetchUnfilledShifts: (startDate?: string, endDate?: string) => Promise<void>;
  createShift: (data: ShiftCreateRequest) => Promise<Shift>;
  createBulkShifts: (data: BulkShiftCreateRequest) => Promise<BulkShiftCreateResponse>;
  bulkUpdateShifts: (data: BulkShiftUpdateRequest) => Promise<BulkShiftUpdateResponse>;
  updateShift: (id: number, data: ShiftCreateRequest) => Promise<Shift>;
  cancelShift: (id: number) => Promise<void>;
  duplicateShift: (shift: Shift) => Promise<Shift>;
  selectShift: (shift: Shift | null) => void;
  setFilters: (filters: Partial<ShiftFilters>) => void;
  clearError: () => void;
}

function getDefaultFilters(): ShiftFilters {
  return {
    startDate: format(new Date(), 'yyyy-MM-dd'),
    endDate: format(addDays(new Date(), 7), 'yyyy-MM-dd'),
    siteId: '',
    roleId: '',
    status: '',
    siteIds: [],
    roleIds: [],
    statuses: [],
    excludeCancelled: true,
  };
}

export const useShiftsStore = create<ShiftsState>((set, get) => ({
  shifts: [],
  unfilledShifts: [],
  selectedShift: null,
  isLoading: false,
  error: null,
  filters: getDefaultFilters(),

  fetchShifts: async (filters?: ShiftFilters) => {
    const currentFilters = filters || get().filters;
    set({ isLoading: true, error: null, filters: currentFilters });

    try {
      const params = new URLSearchParams();
      if (currentFilters.startDate) params.append('startDate', currentFilters.startDate);
      if (currentFilters.endDate) params.append('endDate', currentFilters.endDate);

      // Support both single-select and multi-select for sites
      if (currentFilters.siteIds?.length) {
        currentFilters.siteIds.forEach(id => params.append('siteIds', String(id)));
      } else if (currentFilters.siteId) {
        params.append('siteIds', currentFilters.siteId);
      }

      // Support both single-select and multi-select for roles
      if (currentFilters.roleIds?.length) {
        currentFilters.roleIds.forEach(id => params.append('roleIds', String(id)));
      } else if (currentFilters.roleId) {
        params.append('roleIds', currentFilters.roleId);
      }

      // Support both single-select and multi-select for statuses
      if (currentFilters.statuses?.length) {
        currentFilters.statuses.forEach(s => params.append('statuses', s));
      } else if (currentFilters.status) {
        params.append('statuses', currentFilters.status);
      }

      if (currentFilters.excludeCancelled) params.append('excludeCancelled', 'true');

      const url = params.toString()
        ? `${ENDPOINTS.SHIFTS.BASE}?${params}`
        : ENDPOINTS.SHIFTS.BASE;

      const response = await apiClient.get<Shift[]>(url);
      set({ shifts: response.data, isLoading: false });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to load shifts';
      set({ error: message, isLoading: false });
    }
  },

  fetchUnfilledShifts: async (startDate?: string, endDate?: string) => {
    set({ isLoading: true, error: null });
    try {
      const params = new URLSearchParams();
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);

      const url = params.toString()
        ? `${ENDPOINTS.SHIFTS.UNFILLED}?${params}`
        : ENDPOINTS.SHIFTS.UNFILLED;

      const response = await apiClient.get<Shift[]>(url);
      set({ unfilledShifts: response.data, isLoading: false });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to load unfilled shifts';
      set({ error: message, isLoading: false });
    }
  },

  createShift: async (data: ShiftCreateRequest) => {
    const response = await apiClient.post<Shift>(ENDPOINTS.SHIFTS.BASE, data);
    const newShift = response.data;
    set((state) => ({ shifts: [...state.shifts, newShift] }));
    return newShift;
  },

  createBulkShifts: async (data: BulkShiftCreateRequest) => {
    const response = await apiClient.post<BulkShiftCreateResponse>(
      ENDPOINTS.SHIFTS.BULK,
      data
    );
    const result = response.data;
    set((state) => ({ shifts: [...state.shifts, ...result.shifts] }));
    return result;
  },

  bulkUpdateShifts: async (data: BulkShiftUpdateRequest) => {
    const response = await apiClient.post<BulkShiftUpdateResponse>(
      ENDPOINTS.SHIFTS.BULK_UPDATE,
      data
    );
    return response.data;
  },

  updateShift: async (id: number, data: ShiftCreateRequest) => {
    const response = await apiClient.put<Shift>(ENDPOINTS.SHIFTS.BY_ID(id), data);
    const updated = response.data;
    set((state) => ({
      shifts: state.shifts.map((s) => (s.id === id ? updated : s)),
    }));
    return updated;
  },

  cancelShift: async (id: number) => {
    await apiClient.delete(ENDPOINTS.SHIFTS.BY_ID(id));
    set((state) => ({
      shifts: state.shifts.map((s) =>
        s.id === id ? { ...s, status: 'cancelled' } : s
      ),
    }));
  },

  duplicateShift: async (shift: Shift) => {
    const data: ShiftCreateRequest = {
      siteId: shift.siteId,
      roleId: shift.roleId,
      shiftDate: shift.shiftDate,
      startTime: shift.startTime,
      endTime: shift.endTime,
      breakDurationMinutes: shift.breakDurationMinutes,
      staffRequired: shift.staffRequired,
      notes: shift.notes || undefined,
    };
    const response = await apiClient.post<Shift>(ENDPOINTS.SHIFTS.BASE, data);
    const newShift = response.data;
    set((state) => ({ shifts: [...state.shifts, newShift] }));
    return newShift;
  },

  selectShift: (shift) => set({ selectedShift: shift }),

  setFilters: (filters) =>
    set((state) => ({
      filters: { ...state.filters, ...filters },
    })),

  clearError: () => set({ error: null }),
}));

export { getDefaultFilters as getDefaultShiftFilters };
