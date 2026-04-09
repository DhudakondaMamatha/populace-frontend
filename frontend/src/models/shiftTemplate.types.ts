export interface ScheduleTemplate {
  id: number;
  siteId: number;
  siteName: string;
  name: string;
  active: boolean;
  entries: ScheduleTemplateEntry[];
}

export interface ScheduleTemplateEntry {
  roleId: number | null;
  roleName: string | null;
  roleColor: string | null;
  roleComboId: number | null;
  roleComboName: string | null;
  roleComboColor: string | null;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  breakDurationMinutes: number;
  staffRequired: number;
}

export interface ScheduleTemplateSaveRequest {
  siteId: number;
  name?: string;
  entries: ScheduleTemplateSaveEntry[];
}

export interface ScheduleTemplateSaveEntry {
  roleId?: number;
  roleComboId?: number;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  breakDurationMinutes?: number;
  staffRequired?: number;
}

export interface GenerateShiftsRequest {
  startDate: string;
  endDate: string;
}

export interface GenerateShiftsResponse {
  shiftsCreated: number;
  shiftsSkipped: number;
  skippedDates: string[];
}
