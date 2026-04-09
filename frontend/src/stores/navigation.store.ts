import { create } from 'zustand';
import { navigationApi, NavItem } from '../api/navigation.api';

interface NavigationState {
  items: NavItem[];
  isLoading: boolean;
  fetchNavigation: () => Promise<void>;
  clearNavigation: () => void;
}

export const useNavigationStore = create<NavigationState>((set) => ({
  items: [],
  isLoading: false,

  fetchNavigation: async () => {
    set({ isLoading: true });
    try {
      const items = await navigationApi.getNavigation();
      set({ items, isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  clearNavigation: () => {
    set({ items: [], isLoading: false });
  },
}));
