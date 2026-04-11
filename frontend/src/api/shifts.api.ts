import { apiClient } from './client';
import { ENDPOINTS } from './endpoints';
import { Shift, ShiftCreateRequest } from '../models/shift.types';

export const shiftsApi = {
  async getAll(startDate?: string, endDate?: string): Promise<Shift[]> {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    const url = params.toString()
      ? `${ENDPOINTS.SHIFTS.BASE}?${params}`
      : ENDPOINTS.SHIFTS.BASE;
    const response = await apiClient.get<Shift[]>(url);
    return response.data;
  },

  async getById(id: number): Promise<Shift> {
    const response = await apiClient.get<Shift>(ENDPOINTS.SHIFTS.BY_ID(id));
    return response.data;
  },

  async create(data: ShiftCreateRequest): Promise<Shift> {
    const response = await apiClient.post<Shift>(ENDPOINTS.SHIFTS.BASE, data);
    return response.data;
  },

  async update(id: number, data: ShiftCreateRequest): Promise<Shift> {
    const response = await apiClient.put<Shift>(ENDPOINTS.SHIFTS.BY_ID(id), data);
    return response.data;
  },

  async delete(id: number): Promise<void> {
    await apiClient.delete(ENDPOINTS.SHIFTS.BY_ID(id));
  },
};
