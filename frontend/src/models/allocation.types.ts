export interface Gap {
  shiftId: number | null;
  siteName: string | null;
  roleName: string | null;
  shiftDate: string | null;
  reason: string;
  message: string | null;
}

export interface AllocationResult {
  runId: number;
  businessId: number | null;
  idempotencyKey: string | null;
  runType: string | null;
  status: string;
  dateRangeStart: string | null;
  dateRangeEnd: string | null;
  totalShifts: number;
  shiftsFilled: number;
  shiftsPartial: number;
  shiftsUnfilled: number;
  totalAllocations: number;
  blocksCreated: number;
  gapsDetected: number;
  gapsFilled: number;
  coverUpCount: number;
  breakBackfills: number;
  startedAt: string | null;
  completedAt: string | null;
  errorMessage: string | null;
  errorContext: string | null;
  createdAt: string | null;
}

export interface AllocationRequest {
  startDate: string;
  endDate: string;
  siteIds?: number[];
}

// Manual Allocation Types

export interface EligibleStaffResponse {
  shiftId: number;
  shiftDetails: ShiftDetails;
  alreadyAllocated: AllocatedStaff[];
  eligibleStaff: EligibleStaff[];
  ineligibleStaff: IneligibleStaff[];
}

export interface ShiftDetails {
  siteName: string;
  roleName: string;
  shiftDate: string;
  startTime: string;
  endTime: string;
  staffRequired: number;
  staffAllocated: number;
  remainingSlots: number;
}

export interface AllocatedStaff {
  allocationId: number;
  staffId: number;
  staffName: string;
  allocationType: 'auto' | 'manual';
  status: string;
}

export interface EligibleStaff {
  staffId: number;
  staffName: string;
  score: number;
  fullyEligible: boolean;
  softViolations: SoftViolation[];
}

export interface IneligibleStaff {
  staffId: number;
  staffName: string;
  reason: string;
  hardViolations?: SoftViolation[];
}

export interface AllocationFailureResponse {
  shiftId: number;
  staffId: number;
  overridable: boolean;
  hardViolations: SoftViolation[];
  softViolations: SoftViolation[];
}

export interface SoftViolation {
  code: string;
  message: string;
  actualValue: number | null;
  limitValue: number | null;
}

export interface ManualAllocationRequest {
  staffId: number;
  overrideViolations: boolean;
  overrideReason?: string;
}

export interface ManualAllocationResponse {
  success: boolean;
  allocationId: number;
  shiftId: number;
  staffId: number;
  staffName: string;
  hourlyRate: number;
  estimatedCost: number;
  overrideApplied: boolean;
  overrideReason: string | null;
  overrideConstraints: string[] | null;
}

export interface RemoveAllocationResponse {
  success: boolean;
  allocationId: number;
  shiftId: number | null;
  staffId: number | null;
  staffName: string | null;
  message: string;
}

// Shift Allocation List (for viewing allocations on a shift)
export interface ShiftAllocationList {
  shiftId: number;
  siteName: string;
  roleName: string;
  staffRequired: number;
  staffAllocated: number;
  allocations: AllocationItem[];
}

export interface AllocationItem {
  allocationId: number;
  staffId: number;
  staffName: string;
  allocationType: 'auto' | 'manual';
  status: string;
}

// Reallocate Response
export interface ReallocateResponse {
  shiftId: number;
  removedAutoAllocations: number;
  manualAllocationsPreserved: number;
  newAutoAllocations: number;
  totalAllocations: number;
  staffRequired: number;
  status: string;
}

// Eligibility Check
export interface EligibilityCheckRequest {
  shiftId: number;
  staffId: number;
}

export interface EligibilityCheckResponse {
  shiftId: number;
  staffId: number;
  staffName: string;
  eligible: boolean;
  hardViolations: Violation[];
  softViolations: Violation[];
  ranking: RankingInfo | null;
}

export interface Violation {
  code: string;
  constraintType: 'hard' | 'soft';
  message: string;
  actualValue: number | null;
  limitValue: number | null;
}

export interface RankingInfo {
  finalScore: number;
  skillScore: number;
  availabilityScore: number;
  preferenceScore: number;
  costScore: number;
  balanceScore: number;
  hasPendingLeave: boolean;
  allocationsThisWeek: number;
}

// Allocation Pre-check (for warning dialog)
export interface AllocationPreCheckResponse {
  totalShifts: number;
  openShifts: number;
  partialShifts: number;
  filledShifts: number;
  autoAllocationsToRemove: number;
  manualAllocationsPreserved: number;
  hasFilledShifts: boolean;
  warningMessage: string | null;
}

// Bulk Reallocate Request
export interface BulkReallocateRequest {
  startDate: string;
  endDate: string;
  siteId?: number;
  forceReallocate: boolean;
}
