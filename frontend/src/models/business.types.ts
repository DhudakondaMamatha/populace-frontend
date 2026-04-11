export interface BusinessSettings {
  id: number;
  name: string;
  coverageWindowMinutes: number;
  toleranceOverPercentage: number;
  toleranceUnderPercentage: number;
  maxWeeklyHoursCap: number | null;
  maxConsecutiveDays: number | null;
  minRestBetweenShiftsHours: number | null;
  minBreakDurationMinutes: number | null;
  maxContinuousWorkMinutes: number | null;
  minWorkBeforeBreakMinutes: number | null;
  defaultMaxBreaksPerShift: number | null;
}

export interface BusinessSettingsUpdateRequest {
  coverageWindowMinutes?: number;
  toleranceOverPercentage?: number;
  toleranceUnderPercentage?: number;
  maxWeeklyHoursCap?: number | null;
  maxConsecutiveDays?: number | null;
  minRestBetweenShiftsHours?: number | null;
  minBreakDurationMinutes?: number | null;
  maxContinuousWorkMinutes?: number | null;
  minWorkBeforeBreakMinutes?: number | null;
  defaultMaxBreaksPerShift?: number | null;
}

export interface AllocationRule {
  ruleKey: string;
  label: string;
  enabled: boolean;
  priority: number;
}

export interface AllocationRulesUpdateRequest {
  rules: {
    ruleKey: string;
    enabled: boolean;
    priority: number;
  }[];
}

export const COVERAGE_WINDOW_OPTIONS = [
  { value: 15, label: '15 minutes' },
  { value: 30, label: '30 minutes' },
  { value: 60, label: '60 minutes' },
] as const;
