import { apiClient } from './client';
import { ENDPOINTS } from './endpoints';
import { PermissionLevel } from '../models/auth.types';

export interface UserListItem {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  permissionLevel: PermissionLevel;
  active: boolean;
  lastLoginAt: string | null;
}

export interface UpdatePermissionRequest {
  permissionLevel: PermissionLevel;
}

export const usersApi = {
  async list(): Promise<UserListItem[]> {
    const response = await apiClient.get<UserListItem[]>(ENDPOINTS.USERS.BASE);
    return response.data;
  },

  async getById(id: number): Promise<UserListItem> {
    const response = await apiClient.get<UserListItem>(ENDPOINTS.USERS.BY_ID(id));
    return response.data;
  },

  async updatePermission(id: number, permissionLevel: PermissionLevel): Promise<UserListItem> {
    const request: UpdatePermissionRequest = { permissionLevel };
    const response = await apiClient.put<UserListItem>(
      ENDPOINTS.USERS.PERMISSION(id),
      request
    );
    return response.data;
  },

  async deactivate(id: number): Promise<void> {
    await apiClient.delete(ENDPOINTS.USERS.BY_ID(id));
  },

  async activate(id: number): Promise<UserListItem> {
    const response = await apiClient.put<UserListItem>(
      `${ENDPOINTS.USERS.BY_ID(id)}/activate`
    );
    return response.data;
  },
};
