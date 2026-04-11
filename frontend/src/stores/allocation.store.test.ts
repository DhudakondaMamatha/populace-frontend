import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useAllocationStore } from './allocation.store';

// Mock apiClient
vi.mock('../api/client', () => ({
  apiClient: {
    get: vi.fn(),
    post: vi.fn(),
    delete: vi.fn(),
  },
}));

import { apiClient } from '../api/client';
const mockGet = vi.mocked(apiClient.get);
const mockPost = vi.mocked(apiClient.post);
const mockDelete = vi.mocked(apiClient.delete);

describe('allocation.store', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Reset store state
    useAllocationStore.setState({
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
    });
  });

  describe('runAllocation', () => {
    it('sets isRunning during execution', async () => {
      const result = {
        runId: 1, businessId: null, idempotencyKey: null, runType: null,
        status: 'completed', dateRangeStart: null, dateRangeEnd: null,
        totalShifts: 5, shiftsFilled: 5, shiftsPartial: 0, shiftsUnfilled: 0,
        totalAllocations: 10, blocksCreated: 0, gapsDetected: 0, gapsFilled: 0,
        coverUpCount: 0, breakBackfills: 0,
        startedAt: null, completedAt: null,
        errorMessage: null, errorContext: null, createdAt: null,
      };
      mockPost.mockResolvedValue({ data: result });

      const promise = useAllocationStore.getState().runAllocation({
        startDate: '2024-03-10', endDate: '2024-03-17',
      });

      expect(useAllocationStore.getState().isRunning).toBe(true);

      await promise;

      expect(useAllocationStore.getState().isRunning).toBe(false);
      expect(useAllocationStore.getState().currentRun).toEqual(result);
    });

    it('prepends result to recentRuns', async () => {
      const existing = { runId: 0, businessId: null, idempotencyKey: null, runType: null, status: 'completed', dateRangeStart: null, dateRangeEnd: null, totalShifts: 1, shiftsFilled: 1, shiftsPartial: 0, shiftsUnfilled: 0, totalAllocations: 1, blocksCreated: 0, gapsDetected: 0, gapsFilled: 0, coverUpCount: 0, breakBackfills: 0, startedAt: null, completedAt: null, errorMessage: null, errorContext: null, createdAt: null };
      useAllocationStore.setState({ recentRuns: [existing] });

      const newResult = { ...existing, runId: 1 };
      mockPost.mockResolvedValue({ data: newResult });

      await useAllocationStore.getState().runAllocation({
        startDate: '2024-03-10', endDate: '2024-03-17',
      });

      const runs = useAllocationStore.getState().recentRuns;
      expect(runs[0].runId).toBe(1);
      expect(runs[1].runId).toBe(0);
    });

    it('sets error on failure', async () => {
      mockPost.mockRejectedValue(new Error('Network error'));

      await expect(
        useAllocationStore.getState().runAllocation({
          startDate: '2024-03-10', endDate: '2024-03-17',
        })
      ).rejects.toThrow();

      expect(useAllocationStore.getState().error).toBe('Network error');
      expect(useAllocationStore.getState().isRunning).toBe(false);
    });
  });

  describe('precheckAllocation', () => {
    it('fetches precheck data and stores it', async () => {
      const precheck = {
        totalShifts: 10, openShifts: 7, partialShifts: 3,
        filledShifts: 0, autoAllocationsToRemove: 0,
        manualAllocationsPreserved: 0, hasFilledShifts: false,
        warningMessage: null,
      };
      mockGet.mockResolvedValue({ data: precheck });

      await useAllocationStore.getState().precheckAllocation('2024-03-10', '2024-03-17');

      expect(useAllocationStore.getState().precheck).toEqual(precheck);
      expect(useAllocationStore.getState().isPrechecking).toBe(false);
    });

    it('clears previous precheck before fetching', async () => {
      useAllocationStore.setState({
        precheck: { totalShifts: 1, openShifts: 1, partialShifts: 0, filledShifts: 0, autoAllocationsToRemove: 0, manualAllocationsPreserved: 0, hasFilledShifts: false, warningMessage: null },
      });

      mockGet.mockResolvedValue({ data: { totalShifts: 5, openShifts: 5, partialShifts: 0, filledShifts: 0, autoAllocationsToRemove: 0, manualAllocationsPreserved: 0, hasFilledShifts: false, warningMessage: null } });

      const promise = useAllocationStore.getState().precheckAllocation('2024-03-10', '2024-03-17');

      // Should clear precheck at start
      expect(useAllocationStore.getState().precheck).toBeNull();
      expect(useAllocationStore.getState().isPrechecking).toBe(true);

      await promise;
    });
  });

  describe('bulkReallocate', () => {
    it('clears precheck after successful reallocation', async () => {
      useAllocationStore.setState({
        precheck: { totalShifts: 1, openShifts: 0, partialShifts: 0, filledShifts: 1, autoAllocationsToRemove: 2, manualAllocationsPreserved: 1, hasFilledShifts: true, warningMessage: 'Warning' },
      });

      mockPost.mockResolvedValue({
        data: {
          runId: 1, businessId: null, idempotencyKey: null, runType: null,
          status: 'completed', dateRangeStart: null, dateRangeEnd: null,
          totalShifts: 1, shiftsFilled: 1, shiftsPartial: 0, shiftsUnfilled: 0,
          totalAllocations: 3, blocksCreated: 0, gapsDetected: 0, gapsFilled: 0,
          coverUpCount: 0, breakBackfills: 0,
          startedAt: null, completedAt: null,
          errorMessage: null, errorContext: null, createdAt: null,
        },
      });

      await useAllocationStore.getState().bulkReallocate({
        startDate: '2024-03-10', endDate: '2024-03-17', forceReallocate: true,
      });

      expect(useAllocationStore.getState().precheck).toBeNull();
    });
  });

  describe('fetchEligibleStaff', () => {
    it('stores eligible staff data', async () => {
      const eligibleData = {
        shiftId: 1,
        shiftDetails: { siteName: 'A', roleName: 'G', shiftDate: '2024-03-10', startTime: '08:00', endTime: '16:00', staffRequired: 3, staffAllocated: 1, remainingSlots: 2 },
        alreadyAllocated: [],
        eligibleStaff: [{ staffId: 1, staffName: 'A', score: 100, fullyEligible: true, softViolations: [] }],
        ineligibleStaff: [],
      };
      mockGet.mockResolvedValue({ data: eligibleData });

      await useAllocationStore.getState().fetchEligibleStaff(1);

      expect(useAllocationStore.getState().eligibleStaff).toEqual(eligibleData);
      expect(useAllocationStore.getState().isLoadingEligible).toBe(false);
    });
  });

  describe('createManualAllocation', () => {
    it('returns response and resets loading', async () => {
      const response = {
        success: true, allocationId: 1, shiftId: 1, staffId: 10,
        staffName: 'Alice', hourlyRate: 25, estimatedCost: 200,
        overrideApplied: false, overrideReason: null, overrideConstraints: null,
      };
      mockPost.mockResolvedValue({ data: response });

      const result = await useAllocationStore.getState().createManualAllocation(1, {
        staffId: 10, overrideViolations: false,
      });

      expect(result).toEqual(response);
      expect(useAllocationStore.getState().isLoading).toBe(false);
    });
  });

  describe('removeAllocation', () => {
    it('returns response on success', async () => {
      const response = {
        success: true, allocationId: 1, shiftId: 1,
        staffId: 10, staffName: 'Alice', message: 'Removed',
      };
      mockDelete.mockResolvedValue({ data: response });

      const result = await useAllocationStore.getState().removeAllocation(1, 1);

      expect(result).toEqual(response);
      expect(useAllocationStore.getState().isLoading).toBe(false);
    });

    it('sets error on failure', async () => {
      mockDelete.mockRejectedValue(new Error('Not found'));

      await expect(
        useAllocationStore.getState().removeAllocation(1, 999)
      ).rejects.toThrow();

      expect(useAllocationStore.getState().error).toBe('Not found');
    });
  });

  describe('fetchShiftAllocations', () => {
    it('stores shift allocation data', async () => {
      const data = {
        shiftId: 1, siteName: 'A', roleName: 'G',
        staffRequired: 3, staffAllocated: 2,
        allocations: [
          { allocationId: 1, staffId: 10, staffName: 'A', allocationType: 'auto' as const, status: 'active' },
        ],
      };
      mockGet.mockResolvedValue({ data });

      await useAllocationStore.getState().fetchShiftAllocations(1);

      expect(useAllocationStore.getState().shiftAllocations).toEqual(data);
    });
  });

  describe('reallocateShift', () => {
    it('sets isReallocating during execution', async () => {
      const response = {
        shiftId: 1, removedAutoAllocations: 2, manualAllocationsPreserved: 1,
        newAutoAllocations: 3, totalAllocations: 4, staffRequired: 4, status: 'filled',
      };
      mockPost.mockResolvedValue({ data: response });

      const promise = useAllocationStore.getState().reallocateShift(1);

      expect(useAllocationStore.getState().isReallocating).toBe(true);

      const result = await promise;

      expect(result).toEqual(response);
      expect(useAllocationStore.getState().isReallocating).toBe(false);
    });
  });

  describe('clear methods', () => {
    it('clearEligibleStaff resets eligible staff', () => {
      useAllocationStore.setState({ eligibleStaff: {} as never });
      useAllocationStore.getState().clearEligibleStaff();
      expect(useAllocationStore.getState().eligibleStaff).toBeNull();
    });

    it('clearShiftAllocations resets shift allocations', () => {
      useAllocationStore.setState({ shiftAllocations: {} as never });
      useAllocationStore.getState().clearShiftAllocations();
      expect(useAllocationStore.getState().shiftAllocations).toBeNull();
    });

    it('clearPrecheck resets precheck', () => {
      useAllocationStore.setState({ precheck: {} as never });
      useAllocationStore.getState().clearPrecheck();
      expect(useAllocationStore.getState().precheck).toBeNull();
    });

    it('clearError resets error', () => {
      useAllocationStore.setState({ error: 'some error' });
      useAllocationStore.getState().clearError();
      expect(useAllocationStore.getState().error).toBeNull();
    });
  });
});
