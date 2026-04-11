import { apiClient } from './client';
import { ENDPOINTS } from './endpoints';
import {
  ScheduleTemplate,
  ScheduleTemplateSaveRequest,
  GenerateShiftsRequest,
  GenerateShiftsResponse,
} from '../models/shiftTemplate.types';

export const shiftTemplateApi = {
  async getForSite(siteId: number): Promise<ScheduleTemplate> {
    const response = await apiClient.get<ScheduleTemplate>(
      ENDPOINTS.SHIFT_TEMPLATES.FOR_SITE(siteId)
    );
    return response.data;
  },

  async save(request: ScheduleTemplateSaveRequest): Promise<ScheduleTemplate> {
    const response = await apiClient.post<ScheduleTemplate>(
      ENDPOINTS.SHIFT_TEMPLATES.BASE,
      request
    );
    return response.data;
  },

  async generate(templateId: number, request: GenerateShiftsRequest): Promise<GenerateShiftsResponse> {
    const response = await apiClient.post<GenerateShiftsResponse>(
      ENDPOINTS.SHIFT_TEMPLATES.GENERATE(templateId),
      request
    );
    return response.data;
  },

  async delete(templateId: number): Promise<void> {
    await apiClient.delete(ENDPOINTS.SHIFT_TEMPLATES.BY_ID(templateId));
  },
};
