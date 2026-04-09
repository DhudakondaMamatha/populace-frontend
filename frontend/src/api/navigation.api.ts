import { apiClient } from './client';

export interface NavItem {
  path: string;
  label: string;
  displayOrder: number;
}

export const navigationApi = {
  async getNavigation(): Promise<NavItem[]> {
    const response = await apiClient.get('/navigation');
    return response.data;
  },
};
