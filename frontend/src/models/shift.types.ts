export type ShiftStatus = 'open' | 'partially_filled' | 'filled' | 'cancelled';

export interface Shift {
  id: number;
  siteId: number;
  siteName: string;
  roleId: number;
  roleName: string;
  shiftDate: string;
  startTime: string;
  endTime: string;
  breakDurationMinutes: number;
  totalHours: number | null;
  staffRequired: number;
  staffAllocated: number;
  status: string;
  notes: string | null;
  fillRate: number | null;
}

export interface ShiftCreateRequest {
  siteId: number;
  roleId: number;
  shiftDate: string;
  startTime: string;
  endTime: string;
  breakDurationMinutes?: number;
  staffRequired?: number;
  notes?: string;
}

export interface BulkShiftCreateRequest {
  siteId: number;
  roleId: number;
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  breakDurationMinutes?: number;
  staffRequired?: number;
  notes?: string;
}

export interface BulkShiftCreateResponse {
  shiftsCreated: number;
  shiftsSkipped: number;
  shifts: Shift[];
  skippedDates: string[];
}

export interface BulkShiftUpdateRequest {
  startDate: string;
  endDate: string;
  roleIds?: number[];
  breakDurationMinutes?: number | null;
  staffRequired?: number | null;
}

export interface BulkShiftUpdateResponse {
  updatedCount: number;
}
