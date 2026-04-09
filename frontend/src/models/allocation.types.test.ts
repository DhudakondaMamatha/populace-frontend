import { describe, it, expect } from 'vitest';
import type {
  AllocatedStaff,
  AllocationItem,
  EligibleStaffResponse,
  ManualAllocationRequest,
  AllocationPreCheckResponse,
  ReallocateResponse,
  ShiftAllocationList,
  RemoveAllocationResponse,
} from './allocation.types';

describe('allocation.types', () => {
  describe('AllocatedStaff', () => {
    it('should include status field', () => {
      const staff: AllocatedStaff = {
        allocationId: 1,
        staffId: 10,
        staffName: 'John Doe',
        allocationType: 'manual',
        status: 'active',
      };

      expect(staff.status).toBe('active');
      expect(staff.allocationType).toBe('manual');
    });

    it('should accept auto allocation type', () => {
      const staff: AllocatedStaff = {
        allocationId: 2,
        staffId: 20,
        staffName: 'Jane Smith',
        allocationType: 'auto',
        status: 'active',
      };

      expect(staff.allocationType).toBe('auto');
    });
  });

  describe('AllocationItem', () => {
    it('should have matching structure to AllocatedStaff for consistency', () => {
      const item: AllocationItem = {
        allocationId: 1,
        staffId: 10,
        staffName: 'John Doe',
        allocationType: 'manual',
        status: 'active',
      };

      // Both AllocatedStaff and AllocationItem should carry status
      const staff: AllocatedStaff = {
        allocationId: item.allocationId,
        staffId: item.staffId,
        staffName: item.staffName,
        allocationType: item.allocationType,
        status: item.status,
      };

      expect(staff.status).toBe(item.status);
    });
  });

  describe('EligibleStaffResponse', () => {
    it('should structure shift details with slot tracking', () => {
      const response: EligibleStaffResponse = {
        shiftId: 1,
        shiftDetails: {
          siteName: 'Site A',
          roleName: 'Guard',
          shiftDate: '2024-03-10',
          startTime: '08:00',
          endTime: '16:00',
          staffRequired: 3,
          staffAllocated: 1,
          remainingSlots: 2,
        },
        alreadyAllocated: [
          { allocationId: 100, staffId: 10, staffName: 'Alice', allocationType: 'auto', status: 'active' },
        ],
        eligibleStaff: [
          { staffId: 20, staffName: 'Bob', score: 100, fullyEligible: true, softViolations: [] },
        ],
        ineligibleStaff: [
          { staffId: 30, staffName: 'Charlie', reason: 'On leave' },
        ],
      };

      expect(response.shiftDetails.remainingSlots).toBe(2);
      expect(response.alreadyAllocated).toHaveLength(1);
      expect(response.eligibleStaff).toHaveLength(1);
      expect(response.ineligibleStaff).toHaveLength(1);
    });
  });

  describe('ManualAllocationRequest', () => {
    it('should support override fields', () => {
      const request: ManualAllocationRequest = {
        staffId: 10,
        overrideViolations: true,
        overrideReason: 'Approved by manager',
      };

      expect(request.overrideViolations).toBe(true);
      expect(request.overrideReason).toBe('Approved by manager');
    });

    it('should allow omitting overrideReason when not overriding', () => {
      const request: ManualAllocationRequest = {
        staffId: 10,
        overrideViolations: false,
      };

      expect(request.overrideReason).toBeUndefined();
    });
  });

  describe('AllocationPreCheckResponse', () => {
    it('should indicate reallocation needed when shifts are filled', () => {
      const precheck: AllocationPreCheckResponse = {
        totalShifts: 10,
        openShifts: 3,
        partialShifts: 2,
        filledShifts: 5,
        autoAllocationsToRemove: 12,
        manualAllocationsPreserved: 3,
        hasFilledShifts: true,
        warningMessage: 'Some shifts already have allocations',
      };

      expect(precheck.hasFilledShifts).toBe(true);
      expect(precheck.autoAllocationsToRemove).toBeGreaterThan(0);
    });

    it('should indicate clean allocation when no shifts filled', () => {
      const precheck: AllocationPreCheckResponse = {
        totalShifts: 10,
        openShifts: 8,
        partialShifts: 2,
        filledShifts: 0,
        autoAllocationsToRemove: 0,
        manualAllocationsPreserved: 0,
        hasFilledShifts: false,
        warningMessage: null,
      };

      expect(precheck.hasFilledShifts).toBe(false);
    });
  });

  describe('ReallocateResponse', () => {
    it('should track allocation changes', () => {
      const response: ReallocateResponse = {
        shiftId: 1,
        removedAutoAllocations: 3,
        manualAllocationsPreserved: 1,
        newAutoAllocations: 2,
        totalAllocations: 3,
        staffRequired: 4,
        status: 'partially_filled',
      };

      expect(response.removedAutoAllocations).toBe(3);
      expect(response.manualAllocationsPreserved).toBe(1);
      expect(response.totalAllocations).toBe(3);
    });
  });

  describe('ShiftAllocationList', () => {
    it('should list allocations with status field on each item', () => {
      const list: ShiftAllocationList = {
        shiftId: 1,
        siteName: 'Site A',
        roleName: 'Guard',
        staffRequired: 3,
        staffAllocated: 2,
        allocations: [
          { allocationId: 1, staffId: 10, staffName: 'Alice', allocationType: 'auto', status: 'active' },
          { allocationId: 2, staffId: 20, staffName: 'Bob', allocationType: 'manual', status: 'active' },
        ],
      };

      expect(list.allocations).toHaveLength(2);
      expect(list.allocations[0].status).toBe('active');
      expect(list.allocations[1].allocationType).toBe('manual');
    });
  });

  describe('RemoveAllocationResponse', () => {
    it('should confirm removal with details', () => {
      const response: RemoveAllocationResponse = {
        success: true,
        allocationId: 1,
        shiftId: 5,
        staffId: 10,
        staffName: 'Alice',
        message: 'Allocation removed successfully',
      };

      expect(response.success).toBe(true);
      expect(response.message).toContain('removed');
    });
  });
});
