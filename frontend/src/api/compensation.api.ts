import { apiClient } from './client';
import { ENDPOINTS } from './endpoints';
import {
  Compensation,
  CompensationCreateRequest,
  CompensationUpdateRequest,
} from '../models/compensation.types';

export const compensationApi = {
  async getByStaffId(staffId: number): Promise<Compensation[]> {
    const response = await apiClient.get<Compensation[]>(
      ENDPOINTS.COMPENSATION.BY_STAFF(staffId)
    );
    return response.data;
  },

  async getCurrent(staffId: number): Promise<Compensation | null> {
    try {
      const response = await apiClient.get<Compensation>(
        ENDPOINTS.COMPENSATION.CURRENT(staffId)
      );
      return response.data;
    } catch {
      return null;
    }
  },

  async create(
    staffId: number,
    data: CompensationCreateRequest
  ): Promise<Compensation> {
    const response = await apiClient.post<Compensation>(
      ENDPOINTS.COMPENSATION.BY_STAFF(staffId),
      data
    );
    return response.data;
  },

  async update(
    id: number,
    data: CompensationUpdateRequest
  ): Promise<Compensation> {
    const response = await apiClient.put<Compensation>(
      ENDPOINTS.COMPENSATION.BY_ID(id),
      data
    );
    return response.data;
  },

  async end(id: number, endDate: string): Promise<void> {
    await apiClient.patch(ENDPOINTS.COMPENSATION.BY_ID(id), { endDate });
  },
};
