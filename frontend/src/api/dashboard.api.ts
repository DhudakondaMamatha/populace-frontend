import { apiClient } from './client';

export interface DashboardSummary {
  totalSites: number;
  totalStaff: number;
  totalRoles: number;
  totalShiftsToday: number;
  totalUnallocatedShifts: number;
}

export const dashboardApi = {
  async getSummary(): Promise<DashboardSummary> {
    const response = await apiClient.get<DashboardSummary>('/dashboard/summary');
    return response.data;
  },
};
