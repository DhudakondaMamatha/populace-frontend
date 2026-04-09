import { create } from 'zustand';
import { apiClient } from '../api/client';
import { ENDPOINTS } from '../api/endpoints';
import { Site, SiteCreateRequest } from '../models/site.types';

export interface SiteFilters {
  status?: 'active' | 'inactive' | '';
  search?: string;
}

interface SitesState {
  sites: Site[];
  selectedSite: Site | null;
  isLoading: boolean;
  error: string | null;
  filters: SiteFilters;
  fetchSites: (filters?: SiteFilters) => Promise<void>;
  createSite: (data: SiteCreateRequest) => Promise<Site>;
  updateSite: (id: number, data: SiteCreateRequest) => Promise<Site>;
  deleteSite: (id: number) => Promise<void>;
  selectSite: (site: Site | null) => void;
  setFilters: (filters: SiteFilters) => void;
  clearError: () => void;
}

const DEFAULT_FILTERS: SiteFilters = {
  status: 'active',
  search: '',
};

export const useSitesStore = create<SitesState>((set, get) => ({
  sites: [],
  selectedSite: null,
  isLoading: false,
  error: null,
  filters: DEFAULT_FILTERS,

  fetchSites: async (filters?: SiteFilters) => {
    const currentFilters = filters || get().filters;
    set({ isLoading: true, error: null, filters: currentFilters });

    try {
      const params = new URLSearchParams();
      if (currentFilters.status) params.append('status', currentFilters.status);
      if (currentFilters.search) params.append('search', currentFilters.search);

      const url = params.toString()
        ? `${ENDPOINTS.SITES.BASE}?${params}`
        : ENDPOINTS.SITES.BASE;

      const response = await apiClient.get<Site[]>(url);
      set({ sites: response.data, isLoading: false });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to load sites';
      set({ error: message, isLoading: false });
    }
  },

  createSite: async (data: SiteCreateRequest) => {
    const response = await apiClient.post<Site>(ENDPOINTS.SITES.BASE, data);
    const newSite = response.data;
    set((state) => ({ sites: [...state.sites, newSite] }));
    return newSite;
  },

  updateSite: async (id: number, data: SiteCreateRequest) => {
    const response = await apiClient.put<Site>(ENDPOINTS.SITES.BY_ID(id), data);
    const updated = response.data;
    set((state) => ({
      sites: state.sites.map((s) => (s.id === id ? updated : s)),
    }));
    return updated;
  },

  deleteSite: async (id: number) => {
    await apiClient.delete(ENDPOINTS.SITES.BY_ID(id));
    set((state) => ({
      sites: state.sites.map((s) =>
        s.id === id ? { ...s, active: false } : s
      ),
    }));
  },

  selectSite: (site) => set({ selectedSite: site }),

  setFilters: (filters) => set({ filters }),

  clearError: () => set({ error: null }),
}));
