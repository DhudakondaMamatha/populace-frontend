import { apiClient } from './client';
import { ENDPOINTS } from './endpoints';
import { BusinessSettings, BusinessSettingsUpdateRequest, AllocationRule, AllocationRulesUpdateRequest } from '../models/business.types';

export const businessApi = {
  async getSettings(): Promise<BusinessSettings> {
    const response = await apiClient.get<BusinessSettings>(ENDPOINTS.BUSINESS.SETTINGS);
    return response.data;
  },

  async updateSettings(data: BusinessSettingsUpdateRequest): Promise<BusinessSettings> {
    const response = await apiClient.put<BusinessSettings>(ENDPOINTS.BUSINESS.SETTINGS, data);
    return response.data;
  },

  async getAllocationRules(): Promise<AllocationRule[]> {
    const response = await apiClient.get<AllocationRule[]>(ENDPOINTS.BUSINESS.ALLOCATION_RULES);
    return response.data;
  },

  async updateAllocationRules(data: AllocationRulesUpdateRequest): Promise<AllocationRule[]> {
    const response = await apiClient.put<AllocationRule[]>(ENDPOINTS.BUSINESS.ALLOCATION_RULES, data);
    return response.data;
  },
};
