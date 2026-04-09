import { apiClient } from './client';
import { ENDPOINTS } from './endpoints';
import {
  LeaveRequest,
  LeaveRequestCreate,
  LeaveType,
  LeaveRequestStatus,
} from '../models/leave.types';

export const leaveApi = {
  // Leave requests
  async getAll(): Promise<LeaveRequest[]> {
    const response = await apiClient.get<LeaveRequest[]>(
      ENDPOINTS.LEAVE.REQUESTS
    );
    return response.data;
  },

  async getById(id: number): Promise<LeaveRequest> {
    const response = await apiClient.get<LeaveRequest>(
      ENDPOINTS.LEAVE.BY_ID(id)
    );
    return response.data;
  },

  async getByStaff(
    staffId: number,
    status?: LeaveRequestStatus,
    year?: number
  ): Promise<LeaveRequest[]> {
    const params = new URLSearchParams();
    if (status) params.append('status', status);
    if (year) params.append('year', year.toString());

    const url = params.toString()
      ? `${ENDPOINTS.LEAVE.BY_STAFF(staffId)}?${params}`
      : ENDPOINTS.LEAVE.BY_STAFF(staffId);

    const response = await apiClient.get<LeaveRequest[]>(url);
    return response.data;
  },

  async create(request: LeaveRequestCreate): Promise<LeaveRequest> {
    const response = await apiClient.post<LeaveRequest>(
      ENDPOINTS.LEAVE.REQUESTS,
      request
    );
    return response.data;
  },

  async approve(id: number, notes?: string): Promise<LeaveRequest> {
    const response = await apiClient.put<LeaveRequest>(
      ENDPOINTS.LEAVE.APPROVE(id),
      notes ? { notes } : {}
    );
    return response.data;
  },

  async reject(id: number, notes?: string): Promise<LeaveRequest> {
    const response = await apiClient.put<LeaveRequest>(
      ENDPOINTS.LEAVE.REJECT(id),
      notes ? { notes } : {}
    );
    return response.data;
  },

  async cancel(id: number): Promise<LeaveRequest> {
    const response = await apiClient.put<LeaveRequest>(
      ENDPOINTS.LEAVE.CANCEL(id)
    );
    return response.data;
  },

  // Leave types
  async getTypes(): Promise<LeaveType[]> {
    const response = await apiClient.get<LeaveType[]>(ENDPOINTS.LEAVE.TYPES);
    return response.data;
  },
};
