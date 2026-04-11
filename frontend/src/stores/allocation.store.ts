import { create } from 'zustand';
import { apiClient } from '../api/client';
import { ENDPOINTS } from '../api/endpoints';
import axios from 'axios';
import {
  AllocationResult,
  AllocationRequest,
  AllocationFailureResponse,
  AllocationPreCheckResponse,
  BulkReallocateRequest,
  EligibleStaffResponse,
  ManualAllocationRequest,
  ManualAllocationResponse,
  RemoveAllocationResponse,
  ShiftAllocationList,
  ReallocateResponse,
} from '../models/allocation.types';

/**
 * Custom error for allocation constraint violations (HTTP 409).
 * Contains structured violation data from the server.
 */
export class AllocationConstraintError extends Error {
  constructor(public readonly failure: AllocationFailureResponse) {
    super('Allocation blocked by constraint violations');
    this.name = 'AllocationConstraintError';
  }
}

interface AllocationState {
  currentRun: AllocationResult | null;
  recentRuns: AllocationResult[];
  isRunning: boolean;
  isLoading: boolean;
  error: string | null;
  eligibleStaff: EligibleStaffResponse | null;
  isLoadingEligible: boolean;
  shiftAllocations: ShiftAllocationList | null;
  isReallocating: boolean;
  precheck: AllocationPreCheckResponse | null;
  isPrechecking: boolean;
  runAllocation: (request: AllocationRequest) => Promise<AllocationResult>;
  precheckAllocation: (startDate: string, endDate: string) => Promise<AllocationPreCheckResponse>;
  bulkReallocate: (request: BulkReallocateRequest) => Promise<AllocationResult>;
  fetchRun: (runId: number) => Promise<void>;
  fetchRecentRuns: (limit?: number) => Promise<void>;
  fetchEligibleStaff: (shiftId: number) => Promise<EligibleStaffResponse>;
  createManualAllocation: (shiftId: number, request: ManualAllocationRequest) => Promise<ManualAllocationResponse>;
  removeAllocation: (shiftId: number, blockId: number) => Promise<RemoveAllocationResponse>;
  fetchShiftAllocations: (shiftId: number) => Promise<ShiftAllocationList>;
  reallocateShift: (shiftId: number) => Promise<ReallocateResponse>;
  clearEligibleStaff: () => void;
  clearShiftAllocations: () => void;
  clearPrecheck: () => void;
  clearError: () => void;
}

export const useAllocationStore = create<AllocationState>((set) => ({
  currentRun: null,
  recentRuns: [],
  isRunning: false,
  isLoading: false,
  error: null,
  eligibleStaff: null,
  isLoadingEligible: false,
  shiftAllocations: null,
  isReallocating: false,
  precheck: null,
  isPrechecking: false,

  runAllocation: async (request: AllocationRequest) => {
    set({ isRunning: true, error: null });
    try {
      const response = await apiClient.post<AllocationResult>(
        ENDPOINTS.ALLOCATION.RUN,
        request,
        { timeout: 150000 }
      );
      const result = response.data;
      set((state) => ({
        currentRun: result,
        recentRuns: [result, ...state.recentRuns.slice(0, 9)],
        isRunning: false,
      }));
      return result;
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Allocation failed';
      set({ error: message, isRunning: false });
      throw err;
    }
  },

  precheckAllocation: async (startDate: string, endDate: string) => {
    set({ isPrechecking: true, error: null, precheck: null });
    try {
      const response = await apiClient.get<AllocationPreCheckResponse>(
        ENDPOINTS.ALLOCATION.PRECHECK,
        { params: { startDate, endDate } }
      );
      set({ precheck: response.data, isPrechecking: false });
      return response.data;
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Pre-check failed';
      set({ error: message, isPrechecking: false });
      throw err;
    }
  },

  bulkReallocate: async (request: BulkReallocateRequest) => {
    set({ isRunning: true, error: null });
    try {
      const response = await apiClient.post<AllocationResult>(
        ENDPOINTS.ALLOCATION.REALLOCATE_ALL,
        request,
        { timeout: 150000 }
      );
      const result = response.data;
      set((state) => ({
        currentRun: result,
        recentRuns: [result, ...state.recentRuns.slice(0, 9)],
        isRunning: false,
        precheck: null,
      }));
      return result;
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Re-allocation failed';
      set({ error: message, isRunning: false });
      throw err;
    }
  },

  fetchRun: async (runId: number) => {
    set({ isLoading: true, error: null });
    try {
      const response = await apiClient.get<AllocationResult>(
        ENDPOINTS.ALLOCATION.BY_ID(runId)
      );
      set({ currentRun: response.data, isLoading: false });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to load run';
      set({ error: message, isLoading: false });
    }
  },

  fetchRecentRuns: async (limit = 10) => {
    set({ isLoading: true, error: null });
    try {
      const response = await apiClient.get<AllocationResult[]>(
        `${ENDPOINTS.ALLOCATION.RUNS}?limit=${limit}`
      );
      set({ recentRuns: response.data, isLoading: false });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to load runs';
      set({ error: message, isLoading: false });
    }
  },

  fetchEligibleStaff: async (shiftId: number) => {
    set({ isLoadingEligible: true, error: null });
    try {
      const response = await apiClient.get<EligibleStaffResponse>(
        ENDPOINTS.ALLOCATION.ELIGIBLE_STAFF(shiftId)
      );
      set({ eligibleStaff: response.data, isLoadingEligible: false });
      return response.data;
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to load eligible staff';
      set({ error: message, isLoadingEligible: false });
      throw err;
    }
  },

  createManualAllocation: async (shiftId: number, request: ManualAllocationRequest) => {
    set({ isLoading: true, error: null });
    try {
      const response = await apiClient.post<ManualAllocationResponse>(
        ENDPOINTS.ALLOCATION.CREATE(shiftId),
        request
      );
      set({ isLoading: false });
      return response.data;
    } catch (err: unknown) {
      set({ isLoading: false });
      if (axios.isAxiosError(err) && err.response?.status === 409) {
        const failure: AllocationFailureResponse = err.response.data;
        throw new AllocationConstraintError(failure);
      }
      const message = err instanceof Error ? err.message : 'Failed to create allocation';
      set({ error: message });
      throw err;
    }
  },

  removeAllocation: async (shiftId: number, blockId: number) => {
    set({ isLoading: true, error: null });
    try {
      const response = await apiClient.delete<RemoveAllocationResponse>(
        ENDPOINTS.ALLOCATION.REMOVE(shiftId, blockId)
      );
      set({ isLoading: false });
      return response.data;
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to remove allocation';
      set({ error: message, isLoading: false });
      throw err;
    }
  },

  fetchShiftAllocations: async (shiftId: number) => {
    set({ isLoading: true, error: null });
    try {
      const response = await apiClient.get<ShiftAllocationList>(
        ENDPOINTS.ALLOCATION.SHIFT_ALLOCATIONS(shiftId)
      );
      set({ shiftAllocations: response.data, isLoading: false });
      return response.data;
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to load shift allocations';
      set({ error: message, isLoading: false });
      throw err;
    }
  },

  reallocateShift: async (shiftId: number) => {
    set({ isReallocating: true, error: null });
    try {
      const response = await apiClient.post<ReallocateResponse>(
        ENDPOINTS.ALLOCATION.REALLOCATE(shiftId)
      );
      set({ isReallocating: false });
      return response.data;
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to reallocate shift';
      set({ error: message, isReallocating: false });
      throw err;
    }
  },

  clearEligibleStaff: () => set({ eligibleStaff: null }),

  clearShiftAllocations: () => set({ shiftAllocations: null }),

  clearPrecheck: () => set({ precheck: null }),

  clearError: () => set({ error: null }),
}));
