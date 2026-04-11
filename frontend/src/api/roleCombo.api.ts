import { apiClient } from './client';
import { ENDPOINTS } from './endpoints';
import { RoleCombo, RoleComboCreateRequest } from '../models/roleCombo.types';

export const roleComboApi = {
  async getAll(): Promise<RoleCombo[]> {
    const response = await apiClient.get<RoleCombo[]>(ENDPOINTS.ROLE_COMBOS.BASE);
    return response.data;
  },

  async create(data: RoleComboCreateRequest): Promise<RoleCombo> {
    const response = await apiClient.post<RoleCombo>(ENDPOINTS.ROLE_COMBOS.BASE, data);
    return response.data;
  },

  async update(id: number, data: RoleComboCreateRequest): Promise<RoleCombo> {
    const response = await apiClient.put<RoleCombo>(ENDPOINTS.ROLE_COMBOS.BY_ID(id), data);
    return response.data;
  },

  async delete(id: number): Promise<void> {
    await apiClient.delete(ENDPOINTS.ROLE_COMBOS.BY_ID(id));
  },
};
