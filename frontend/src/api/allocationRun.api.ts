import { apiClient } from './client';
import { ENDPOINTS } from './endpoints';
import { AllocationRun, AllocationRunFilters } from '../models/allocationRun.types';

export const allocationRunApi = {
  async getAll(filters?: AllocationRunFilters): Promise<AllocationRun[]> {
    const params = new URLSearchParams();
    if (filters?.status) params.append('status', filters.status);
    if (filters?.startDate) params.append('startDate', filters.startDate);
    if (filters?.endDate) params.append('endDate', filters.endDate);

    const queryString = params.toString();
    const url = queryString
      ? `${ENDPOINTS.ALLOCATION_RUNS.BASE}?${queryString}`
      : ENDPOINTS.ALLOCATION_RUNS.BASE;

    const response = await apiClient.get<AllocationRun[]>(url);
    return response.data;
  },

  async getById(id: number): Promise<AllocationRun> {
    const response = await apiClient.get<AllocationRun>(ENDPOINTS.ALLOCATION_RUNS.BY_ID(id));
    return response.data;
  },
};
