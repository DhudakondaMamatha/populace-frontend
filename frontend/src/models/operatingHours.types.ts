export interface OperatingHours {
  id: number;
  siteId: number;
  dayOfWeek: number; // 0=Sunday, 1=Monday, ..., 6=Saturday
  isClosed: boolean;
  openTime: string | null; // HH:mm format
  closeTime: string | null; // HH:mm format
}

export interface OperatingHoursRequest {
  dayOfWeek: number;
  isClosed: boolean;
  openTime?: string | null;
  closeTime?: string | null;
}

export interface BulkOperatingHoursRequest {
  hours: OperatingHoursRequest[];
}

export const DAY_NAMES = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const;

export function getDayName(dayOfWeek: number): string {
  return DAY_NAMES[dayOfWeek] || 'Unknown';
}
