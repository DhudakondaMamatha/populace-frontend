import { create } from 'zustand';
import { apiClient } from '../api/client';
import { ENDPOINTS } from '../api/endpoints';
import { Staff, UnifiedStaffCreateRequest, StaffUpdateRequest } from '../models/staff.types';

export interface StaffFilters {
  status?: string;
  employmentType?: string;
  roleId?: string;
  siteId?: string;
  search?: string;
}

interface StaffState {
  staff: Staff[];
  selectedStaff: Staff | null;
  isLoading: boolean;
  error: string | null;
  filters: StaffFilters;
  fetchStaff: (filters?: StaffFilters) => Promise<void>;
  createStaff: (data: UnifiedStaffCreateRequest) => Promise<Staff>;
  updateStaff: (id: number, data: StaffUpdateRequest) => Promise<Staff>;
  terminateStaff: (id: number) => Promise<void>;
  assignRoles: (id: number, roleIds: number[]) => Promise<Staff>;
  assignSites: (id: number, siteIds: number[]) => Promise<Staff>;
  selectStaff: (staff: Staff | null) => void;
  setFilters: (filters: StaffFilters) => void;
  clearError: () => void;
}

const DEFAULT_FILTERS: StaffFilters = {
  status: 'active',
  employmentType: '',
  roleId: '',
  siteId: '',
  search: '',
};

export const useStaffStore = create<StaffState>((set, get) => ({
  staff: [],
  selectedStaff: null,
  isLoading: false,
  error: null,
  filters: DEFAULT_FILTERS,

  fetchStaff: async (filters?: StaffFilters) => {
    const currentFilters = filters || get().filters;
    set({ isLoading: true, error: null, filters: currentFilters });

    try {
      const params = new URLSearchParams();
      if (currentFilters.status) params.append('status', currentFilters.status);
      if (currentFilters.employmentType) params.append('employmentType', currentFilters.employmentType);
      if (currentFilters.roleId) params.append('roleId', currentFilters.roleId);
      if (currentFilters.siteId) params.append('siteId', currentFilters.siteId);
      if (currentFilters.search) params.append('search', currentFilters.search);

      const url = params.toString()
        ? `${ENDPOINTS.STAFF.BASE}?${params}`
        : ENDPOINTS.STAFF.BASE;

      const response = await apiClient.get<Staff[]>(url);
      set({ staff: response.data, isLoading: false });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to load staff';
      set({ error: message, isLoading: false });
    }
  },

  createStaff: async (data: UnifiedStaffCreateRequest) => {
    const response = await apiClient.post<Staff>(ENDPOINTS.STAFF.BASE, data);
    const newStaff = response.data;
    set((state) => ({ staff: [...state.staff, newStaff] }));
    return newStaff;
  },

  updateStaff: async (id: number, data: StaffUpdateRequest) => {
    const response = await apiClient.put<Staff>(ENDPOINTS.STAFF.BY_ID(id), data);
    const updated = response.data;
    set((state) => ({
      staff: state.staff.map((s) => (s.id === id ? updated : s)),
    }));
    return updated;
  },

  terminateStaff: async (id: number) => {
    await apiClient.delete(ENDPOINTS.STAFF.BY_ID(id));
    set((state) => ({
      staff: state.staff.map((s) =>
        s.id === id ? { ...s, employmentStatus: 'terminated' } : s
      ),
    }));
  },

  assignRoles: async (id: number, roleIds: number[]) => {
    const response = await apiClient.put<Staff>(ENDPOINTS.STAFF.ROLES(id), { ids: roleIds });
    const updated = response.data;
    set((state) => ({
      staff: state.staff.map((s) => (s.id === id ? updated : s)),
    }));
    return updated;
  },

  assignSites: async (id: number, siteIds: number[]) => {
    const response = await apiClient.put<Staff>(ENDPOINTS.STAFF.SITES(id), { ids: siteIds });
    const updated = response.data;
    set((state) => ({
      staff: state.staff.map((s) => (s.id === id ? updated : s)),
    }));
    return updated;
  },

  selectStaff: (staff) => set({ selectedStaff: staff }),

  setFilters: (filters) => set({ filters }),

  clearError: () => set({ error: null }),
}));
