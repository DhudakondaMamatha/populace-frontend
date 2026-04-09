export type RunStatus = 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled';

export interface AllocationRun {
  runId: number;
  businessId: number;
  idempotencyKey: string | null;
  runType: string;
  dateRangeStart: string;
  dateRangeEnd: string;
  status: RunStatus;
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
  createdAt: string;
}

export interface AllocationRunFilters {
  status?: RunStatus;
  startDate?: string;
  endDate?: string;
}
