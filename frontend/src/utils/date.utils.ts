import { format, parseISO } from 'date-fns';

// All dates from API are UTC. These functions convert for display only.
// NEVER use these for business logic calculations.

/**
 * Format UTC date string to local date display
 * Input: "2024-01-15" (from API)
 * Output: "Jan 15, 2024"
 */
export function formatDate(utcDateString: string): string {
  if (!utcDateString) return '';
  const date = parseISO(utcDateString);
  return format(date, 'MMM d, yyyy');
}

/**
 * Format time string to local display
 * Input: "14:30" (from API, representing wall clock time at site)
 * Output: "2:30 PM" (formatted for display)
 */
export function formatTime(timeString: string): string {
  if (!timeString) return '';
  const [hours, minutes] = timeString.split(':').map(Number);
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return format(date, 'h:mm a');
}

/**
 * Format UTC datetime string to local display
 * Input: "2024-01-15T14:30:00Z" (from API)
 * Output: "Jan 15, 2024 at 2:30 PM"
 */
export function formatDateTime(utcDateTimeString: string): string {
  if (!utcDateTimeString) return '';
  const date = parseISO(utcDateTimeString);
  return format(date, "MMM d, yyyy 'at' h:mm a");
}

/**
 * Format date for API submission
 * Input: Date object from date picker
 * Output: "2024-01-15" (ISO date format for API)
 */
export function toApiDate(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

/**
 * Format date range for display
 */
export function formatDateRange(start: string, end: string): string {
  return `${formatDate(start)} - ${formatDate(end)}`;
}
