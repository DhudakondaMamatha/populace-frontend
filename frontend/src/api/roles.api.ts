import { apiClient } from './client';
import { ENDPOINTS } from './endpoints';
import { Role, RoleCreateRequest } from '../models/role.types';

export const rolesApi = {
  async getAll(): Promise<Role[]> {
    const response = await apiClient.get<Role[]>(ENDPOINTS.ROLES.BASE);
    return response.data;
  },

  async getById(id: number): Promise<Role> {
    const response = await apiClient.get<Role>(ENDPOINTS.ROLES.BY_ID(id));
    return response.data;
  },

  async create(data: RoleCreateRequest): Promise<Role> {
    const response = await apiClient.post<Role>(ENDPOINTS.ROLES.BASE, data);
    return response.data;
  },

  async update(id: number, data: RoleCreateRequest): Promise<Role> {
    const response = await apiClient.put<Role>(ENDPOINTS.ROLES.BY_ID(id), data);
    return response.data;
  },

  async delete(id: number): Promise<void> {
    await apiClient.delete(ENDPOINTS.ROLES.BY_ID(id));
  },
};
