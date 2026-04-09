import { apiClient } from './client';
import { ENDPOINTS } from './endpoints';
import {
  Staff,
  UnifiedStaffCreateRequest,
  UnifiedStaffUpsertRequest,
  WorkParameters,
  WorkParametersUpdateRequest,
  LeaveSummary,
  BulkUploadResponse,
  BulkUpsertResponse,
  StaffRole,
  BreakRulesUpdateRequest,
  ValidationResult,
} from '../models/staff.types';

export const staffApi = {
  async getAll(): Promise<Staff[]> {
    const response = await apiClient.get<Staff[]>(ENDPOINTS.STAFF.BASE);
    return response.data;
  },

  async getById(id: number): Promise<Staff> {
    const response = await apiClient.get<Staff>(ENDPOINTS.STAFF.BY_ID(id));
    return response.data;
  },

  async create(data: UnifiedStaffCreateRequest): Promise<Staff> {
    const response = await apiClient.post<Staff>(ENDPOINTS.STAFF.BASE, data);
    return response.data;
  },

  async delete(id: number): Promise<void> {
    await apiClient.delete(ENDPOINTS.STAFF.BY_ID(id));
  },

  async getCompetenceLevels(staffId: number): Promise<string[]> {
    const response = await apiClient.get<string[]>(`${ENDPOINTS.STAFF.BY_ID(staffId)}/competence-levels`);
    return response.data;
  },

  async updateCompetenceLevels(staffId: number, levels: string[]): Promise<string[]> {
    const response = await apiClient.put<string[]>(`${ENDPOINTS.STAFF.BY_ID(staffId)}/competence-levels`, levels);
    return response.data;
  },

  async getWorkParameters(staffId: number): Promise<WorkParameters> {
    const response = await apiClient.get<WorkParameters>(`${ENDPOINTS.STAFF.BY_ID(staffId)}/work-parameters`);
    return response.data;
  },

  async updateWorkParameters(staffId: number, data: WorkParametersUpdateRequest): Promise<WorkParameters> {
    const response = await apiClient.put<WorkParameters>(`${ENDPOINTS.STAFF.BY_ID(staffId)}/work-parameters`, data);
    return response.data;
  },

  async deleteWorkParameters(staffId: number): Promise<void> {
    await apiClient.delete(`${ENDPOINTS.STAFF.BY_ID(staffId)}/work-parameters`);
  },

  async getLeaveSummary(staffId: number, year?: number): Promise<LeaveSummary> {
    const url = year
      ? `${ENDPOINTS.STAFF.BY_ID(staffId)}/leave-summary?year=${year}`
      : `${ENDPOINTS.STAFF.BY_ID(staffId)}/leave-summary`;
    const response = await apiClient.get<LeaveSummary>(url);
    return response.data;
  },

  async downloadBulkUploadSample(): Promise<Blob> {
    const response = await apiClient.get(`${ENDPOINTS.STAFF.BASE}/bulk-upload/sample`, {
      responseType: 'blob',
    });
    return response.data;
  },

  async bulkUpload(file: File): Promise<BulkUploadResponse> {
    const formData = new FormData();
    formData.append('file', file);
    const response = await apiClient.post<BulkUploadResponse>(
      `${ENDPOINTS.STAFF.BASE}/bulk-upload`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return response.data;
  },

  async assignRoles(staffId: number, roleIds: number[], primaryIds?: number[]): Promise<Staff> {
    const response = await apiClient.put<Staff>(
      `${ENDPOINTS.STAFF.BY_ID(staffId)}/roles`,
      { ids: roleIds, primaryIds: primaryIds ?? [] }
    );
    return response.data;
  },

  async assignSites(staffId: number, siteIds: number[]): Promise<Staff> {
    const response = await apiClient.put<Staff>(
      `${ENDPOINTS.STAFF.BY_ID(staffId)}/sites`,
      { ids: siteIds }
    );
    return response.data;
  },

  async getStaffRoles(staffId: number): Promise<StaffRole[]> {
    const response = await apiClient.get<StaffRole[]>(
      `${ENDPOINTS.STAFF.BY_ID(staffId)}/staff-roles`
    );
    return response.data;
  },

  async updateBreakRules(
    staffId: number,
    roleId: number,
    data: BreakRulesUpdateRequest
  ): Promise<StaffRole> {
    const response = await apiClient.put<StaffRole>(
      `${ENDPOINTS.STAFF.BY_ID(staffId)}/staff-roles/${roleId}/break-rules`,
      data
    );
    return response.data;
  },

  async clearBreakRules(staffId: number, roleId: number): Promise<void> {
    await apiClient.delete(
      `${ENDPOINTS.STAFF.BY_ID(staffId)}/staff-roles/${roleId}/break-rules`
    );
  },

  /**
   * Unified upsert: creates if id is null, updates if id is present.
   */
  async upsert(data: UnifiedStaffUpsertRequest): Promise<Staff> {
    const response = await apiClient.post<Staff>(`${ENDPOINTS.STAFF.BASE}/upsert`, data);
    return response.data;
  },

  /**
   * Bulk upsert: processes multiple staff in a single request.
   * Each item is processed in its own transaction.
   */
  async bulkUpsert(data: UnifiedStaffUpsertRequest[]): Promise<BulkUpsertResponse> {
    const response = await apiClient.post<BulkUpsertResponse>(
      `${ENDPOINTS.STAFF.BASE}/bulk-upsert`,
      data
    );
    return response.data;
  },

  /**
   * Validate a staff upsert request without persisting.
   * Returns validation errors if any.
   */
  async validate(data: UnifiedStaffUpsertRequest): Promise<ValidationResult> {
    const response = await apiClient.post<ValidationResult>(
      `${ENDPOINTS.STAFF.BASE}/validate`,
      data
    );
    return response.data;
  },
};
