export type ViewMode = 'day' | 'week' | 'month';

export interface ScheduleRole {
  id: number;
  name: string;
  color?: string;
}

export interface ShiftAllocation {
  id: number;
  shiftId: number;
  date: string;
  startTime: string;
  endTime: string;
  totalHours: number;
  breakMinutes: number;
  breakStartTime: string | null;
  breakEndTime: string | null;
  roleId: number;
  roleName: string;
  siteId: number;
  siteName: string;
}

export interface WeeklySummary {
  totalHours: number;
  totalBreakMinutes: number;
}

export interface StaffSchedule {
  staffId: number;
  staffName: string;
  roles: ScheduleRole[];
  shifts: ShiftAllocation[];
  weeklySummary: WeeklySummary;
}

export interface DateRange {
  start: string;
  end: string;
}

export interface ScheduleFilters {
  siteId: string;
  roleId: string;
  resourceName: string;
}
