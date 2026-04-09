import { create } from 'zustand';
import { apiClient } from '../api/client';
import { ENDPOINTS } from '../api/endpoints';
import { Role, RoleCreateRequest } from '../models/role.types';

export interface RoleFilters {
  status?: 'active' | 'inactive' | '';
  search?: string;
}

interface RolesState {
  roles: Role[];
  selectedRole: Role | null;
  isLoading: boolean;
  error: string | null;
  filters: RoleFilters;
  fetchRoles: (filters?: RoleFilters) => Promise<void>;
  createRole: (data: RoleCreateRequest) => Promise<Role>;
  updateRole: (id: number, data: RoleCreateRequest) => Promise<Role>;
  deleteRole: (id: number) => Promise<void>;
  selectRole: (role: Role | null) => void;
  setFilters: (filters: RoleFilters) => void;
  clearError: () => void;
}

const DEFAULT_FILTERS: RoleFilters = {
  status: 'active',
  search: '',
};

export const useRolesStore = create<RolesState>((set, get) => ({
  roles: [],
  selectedRole: null,
  isLoading: false,
  error: null,
  filters: DEFAULT_FILTERS,

  fetchRoles: async (filters?: RoleFilters) => {
    const currentFilters = filters || get().filters;
    set({ isLoading: true, error: null, filters: currentFilters });

    try {
      const params = new URLSearchParams();
      if (currentFilters.status) params.append('status', currentFilters.status);
      if (currentFilters.search) params.append('search', currentFilters.search);

      const url = params.toString()
        ? `${ENDPOINTS.ROLES.BASE}?${params}`
        : ENDPOINTS.ROLES.BASE;

      const response = await apiClient.get<Role[]>(url);
      set({ roles: response.data, isLoading: false });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to load roles';
      set({ error: message, isLoading: false });
    }
  },

  createRole: async (data: RoleCreateRequest) => {
    const response = await apiClient.post<Role>(ENDPOINTS.ROLES.BASE, data);
    const newRole = response.data;
    set((state) => ({ roles: [...state.roles, newRole] }));
    return newRole;
  },

  updateRole: async (id: number, data: RoleCreateRequest) => {
    const response = await apiClient.put<Role>(ENDPOINTS.ROLES.BY_ID(id), data);
    const updated = response.data;
    set((state) => ({
      roles: state.roles.map((r) => (r.id === id ? updated : r)),
    }));
    return updated;
  },

  deleteRole: async (id: number) => {
    await apiClient.delete(ENDPOINTS.ROLES.BY_ID(id));
    set((state) => ({
      roles: state.roles.map((r) =>
        r.id === id ? { ...r, active: false } : r
      ),
    }));
  },

  selectRole: (role) => set({ selectedRole: role }),

  setFilters: (filters) => set({ filters }),

  clearError: () => set({ error: null }),
}));
