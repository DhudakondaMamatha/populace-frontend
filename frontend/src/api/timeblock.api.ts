import { apiClient } from './client';
import { ENDPOINTS } from './endpoints';
import { TimeBlock } from '../models/timeblock.types';

export const timeBlockApi = {
  async getByShift(shiftId: number): Promise<TimeBlock[]> {
    const response = await apiClient.get<TimeBlock[]>(ENDPOINTS.TIME_BLOCKS.BY_SHIFT(shiftId));
    return response.data;
  },

  async getByStaff(staffId: number): Promise<TimeBlock[]> {
    const response = await apiClient.get<TimeBlock[]>(ENDPOINTS.TIME_BLOCKS.BY_STAFF(staffId));
    return response.data;
  },

  async getByStaffAndDate(staffId: number, date: string): Promise<TimeBlock[]> {
    const response = await apiClient.get<TimeBlock[]>(ENDPOINTS.TIME_BLOCKS.BY_STAFF_DATE(staffId, date));
    return response.data;
  },
};
