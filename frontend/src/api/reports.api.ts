import { apiClient } from './client';

export interface SiteAllocationSummary {
  siteId: number;
  siteName: string;
  totalShifts: number;
  filledShifts: number;
  fillRate: number;
}

export interface AllocationSummaryReport {
  totalShifts: number;
  filledShifts: number;
  partiallyFilledShifts: number;
  unfilledShifts: number;
  fillRate: number;
  bySite: SiteAllocationSummary[];
}

export interface StaffHoursEntry {
  staffId: number;
  staffName: string;
  employeeCode: string;
  workedHours: number;
  overtimeHours: number;
  totalHours: number;
}

export interface StaffHoursReport {
  totalStaffWithHours: number;
  totalWorkedHours: number;
  totalOvertimeHours: number;
  averageHoursPerStaff: number;
  staffEntries: StaffHoursEntry[];
}

export const reportsApi = {
  async getAllocationSummary(): Promise<AllocationSummaryReport> {
    const response = await apiClient.get<AllocationSummaryReport>('/reports/allocation-summary');
    return response.data;
  },

  async getStaffHours(): Promise<StaffHoursReport> {
    const response = await apiClient.get<StaffHoursReport>('/reports/staff-hours');
    return response.data;
  },
};
