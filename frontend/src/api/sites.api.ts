import { apiClient } from './client';
import { ENDPOINTS } from './endpoints';
import { Site, SiteCreateRequest } from '../models/site.types';

export const sitesApi = {
  async getAll(): Promise<Site[]> {
    const response = await apiClient.get<Site[]>(ENDPOINTS.SITES.BASE);
    return response.data;
  },

  async getById(id: number): Promise<Site> {
    const response = await apiClient.get<Site>(ENDPOINTS.SITES.BY_ID(id));
    return response.data;
  },

  async create(data: SiteCreateRequest): Promise<Site> {
    const response = await apiClient.post<Site>(ENDPOINTS.SITES.BASE, data);
    return response.data;
  },

  async update(id: number, data: SiteCreateRequest): Promise<Site> {
    const response = await apiClient.put<Site>(ENDPOINTS.SITES.BY_ID(id), data);
    return response.data;
  },

  async delete(id: number): Promise<void> {
    await apiClient.delete(ENDPOINTS.SITES.BY_ID(id));
  },
};
