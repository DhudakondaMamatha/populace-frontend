import { apiClient } from './client';
import {
  OperatingHours,
  OperatingHoursRequest,
  BulkOperatingHoursRequest
} from '../models/operatingHours.types';

const baseUrl = (siteId: number | string) => `/sites/${siteId}/operating-hours`;

export const operatingHoursApi = {
  getAll: async (siteId: number): Promise<OperatingHours[]> => {
    const response = await apiClient.get<OperatingHours[]>(baseUrl(siteId));
    return response.data;
  },

  setBulk: async (siteId: number, request: BulkOperatingHoursRequest): Promise<OperatingHours[]> => {
    const response = await apiClient.put<OperatingHours[]>(baseUrl(siteId), request);
    return response.data;
  },

  setDay: async (siteId: number, dayOfWeek: number, request: OperatingHoursRequest): Promise<OperatingHours> => {
    const response = await apiClient.put<OperatingHours>(`${baseUrl(siteId)}/${dayOfWeek}`, request);
    return response.data;
  },

  deleteDay: async (siteId: number, dayOfWeek: number): Promise<void> => {
    await apiClient.delete(`${baseUrl(siteId)}/${dayOfWeek}`);
  },
};
