import { apiClient } from './client';
import { ENDPOINTS } from './endpoints';
import {
  AllocationResult,
  AllocationRequest,
  AllocationPreCheckResponse,
  BulkReallocateRequest,
  EligibleStaffResponse,
  EligibilityCheckRequest,
  EligibilityCheckResponse,
  ManualAllocationRequest,
  ManualAllocationResponse,
  RemoveAllocationResponse,
  ShiftAllocationList,
  ReallocateResponse,
} from '../models/allocation.types';

export const allocationApi = {
  // Pre-check allocation (for warning dialog)
  async precheckAllocation(startDate: string, endDate: string): Promise<AllocationPreCheckResponse> {
    const response = await apiClient.get<AllocationPreCheckResponse>(
      ENDPOINTS.ALLOCATION.PRECHECK,
      { params: { startDate, endDate } }
    );
    return response.data;
  },

  // Bulk allocation
  async runAllocation(request: AllocationRequest): Promise<AllocationResult> {
    const response = await apiClient.post<AllocationResult>(
      ENDPOINTS.ALLOCATION.RUN,
      request
    );
    return response.data;
  },

  // Bulk re-allocation (clears auto-allocations and re-runs)
  async bulkReallocate(request: BulkReallocateRequest): Promise<AllocationResult> {
    const response = await apiClient.post<AllocationResult>(
      ENDPOINTS.ALLOCATION.REALLOCATE_ALL,
      request
    );
    return response.data;
  },

  async getRunById(id: number): Promise<AllocationResult> {
    const response = await apiClient.get<AllocationResult>(
      ENDPOINTS.ALLOCATION.BY_ID(id)
    );
    return response.data;
  },

  async getRecentRuns(limit = 10): Promise<AllocationResult[]> {
    const response = await apiClient.get<AllocationResult[]>(
      `${ENDPOINTS.ALLOCATION.RUNS}?limit=${limit}`
    );
    return response.data;
  },

  // Manual allocation
  async getEligibleStaff(shiftId: number): Promise<EligibleStaffResponse> {
    const response = await apiClient.get<EligibleStaffResponse>(
      ENDPOINTS.ALLOCATION.ELIGIBLE_STAFF(shiftId)
    );
    return response.data;
  },

  async checkEligibility(request: EligibilityCheckRequest): Promise<EligibilityCheckResponse> {
    const response = await apiClient.post<EligibilityCheckResponse>(
      ENDPOINTS.ALLOCATION.ELIGIBILITY,
      request
    );
    return response.data;
  },

  async createAllocation(shiftId: number, request: ManualAllocationRequest): Promise<ManualAllocationResponse> {
    const response = await apiClient.post<ManualAllocationResponse>(
      ENDPOINTS.ALLOCATION.CREATE(shiftId),
      request
    );
    return response.data;
  },

  async removeAllocation(shiftId: number, blockId: number): Promise<RemoveAllocationResponse> {
    const response = await apiClient.delete<RemoveAllocationResponse>(
      ENDPOINTS.ALLOCATION.REMOVE(shiftId, blockId)
    );
    return response.data;
  },

  // Shift allocations
  async getShiftAllocations(shiftId: number): Promise<ShiftAllocationList> {
    const response = await apiClient.get<ShiftAllocationList>(
      ENDPOINTS.ALLOCATION.SHIFT_ALLOCATIONS(shiftId)
    );
    return response.data;
  },

  async reallocateShift(shiftId: number): Promise<ReallocateResponse> {
    const response = await apiClient.post<ReallocateResponse>(
      ENDPOINTS.ALLOCATION.REALLOCATE(shiftId)
    );
    return response.data;
  },
};
