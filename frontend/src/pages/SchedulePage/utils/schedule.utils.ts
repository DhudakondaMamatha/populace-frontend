import { StaffSchedule, ShiftAllocation } from '../../../models/schedule.types';
import { format, eachDayOfInterval, parseISO } from 'date-fns';

export interface DayShifts {
  date: string;
  shifts: ShiftAllocation[];
}

export interface StaffScheduleMatrix {
  staffId: number;
  staffName: string;
  roles: { id: number; name: string; color?: string }[];
  days: DayShifts[];
  totalHours: number;
  totalBreakMinutes: number;
}

export interface ShiftGroup {
  shifts: ShiftAllocation[];
  column: number;
  totalColumns: number;
}

export function buildScheduleMatrix(
  staffSchedules: StaffSchedule[],
  startDate: string,
  endDate: string
): StaffScheduleMatrix[] {
  const dates = generateDateRange(startDate, endDate);

  return staffSchedules.map((staff) => ({
    staffId: staff.staffId,
    staffName: staff.staffName,
    roles: staff.roles,
    days: dates.map((date) => ({
      date,
      shifts: getShiftsForDate(staff.shifts, date),
    })),
    totalHours: staff.weeklySummary?.totalHours ?? 0,
    totalBreakMinutes: staff.weeklySummary?.totalBreakMinutes ?? 0,
  }));
}

function generateDateRange(startDate: string, endDate: string): string[] {
  const start = parseISO(startDate);
  const end = parseISO(endDate);

  return eachDayOfInterval({ start, end }).map((date) =>
    format(date, 'yyyy-MM-dd')
  );
}

function getShiftsForDate(shifts: ShiftAllocation[], date: string): ShiftAllocation[] {
  return shifts.filter((shift) => shift.date === date);
}

export function parseTimeToMinutes(timeStr: string): number {
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours * 60 + minutes;
}

function getAdjustedEndMinutes(startMinutes: number, endMinutes: number): number {
  // Handle overnight shifts: if end <= start, add 24 hours
  if (endMinutes <= startMinutes) {
    return endMinutes + 24 * 60;
  }
  return endMinutes;
}

export function shiftsOverlap(shift1: ShiftAllocation, shift2: ShiftAllocation): boolean {
  const start1 = parseTimeToMinutes(shift1.startTime);
  const rawEnd1 = parseTimeToMinutes(shift1.endTime);
  const end1 = getAdjustedEndMinutes(start1, rawEnd1);

  const start2 = parseTimeToMinutes(shift2.startTime);
  const rawEnd2 = parseTimeToMinutes(shift2.endTime);
  const end2 = getAdjustedEndMinutes(start2, rawEnd2);

  return start1 < end2 && start2 < end1;
}

export function groupOverlappingShifts(shifts: ShiftAllocation[]): ShiftGroup[] {
  if (shifts.length === 0) return [];

  const sorted = [...shifts].sort(
    (a, b) => parseTimeToMinutes(a.startTime) - parseTimeToMinutes(b.startTime)
  );

  const groups: ShiftAllocation[][] = [];
  let currentGroup: ShiftAllocation[] = [sorted[0]];

  for (let i = 1; i < sorted.length; i++) {
    const current = sorted[i];
    const overlapsWithGroup = currentGroup.some((shift) =>
      shiftsOverlap(shift, current)
    );

    if (overlapsWithGroup) {
      currentGroup.push(current);
    } else {
      groups.push(currentGroup);
      currentGroup = [current];
    }
  }
  groups.push(currentGroup);

  return groups.flatMap((group) => assignColumns(group));
}

function assignColumns(group: ShiftAllocation[]): ShiftGroup[] {
  const totalColumns = group.length;

  return group.map((shift, index) => ({
    shifts: [shift],
    column: index,
    totalColumns,
  }));
}

/**
 * SINGLE SOURCE OF TRUTH for role colors
 * All components must import from here - no duplicates allowed
 */
const ROLE_COLORS: Record<string, { background: string; text: string }> = {
  manager: { background: '#DCFCE7', text: '#166534' },
  cashier: { background: '#FFE4E6', text: '#9F1239' },
  assistant: { background: '#DBEAFE', text: '#1E40AF' },
  cleaner: { background: '#FEF3C7', text: '#92400E' },
  nurse: { background: '#E0E7FF', text: '#3730A3' },
  doctor: { background: '#D1FAE5', text: '#065F46' },
  default: { background: '#EDE9FE', text: '#5B21B6' },
};

export function getRoleColor(roleName: string): string {
  const name = roleName.toLowerCase();

  if (name.includes('shift manager') || name.includes('manager')) {
    return ROLE_COLORS.manager.background;
  }
  if (name.includes('cashier')) {
    return ROLE_COLORS.cashier.background;
  }
  if (name.includes('assistant')) {
    return ROLE_COLORS.assistant.background;
  }
  if (name.includes('cleaner')) {
    return ROLE_COLORS.cleaner.background;
  }
  if (name.includes('nurse')) {
    return ROLE_COLORS.nurse.background;
  }
  if (name.includes('doctor')) {
    return ROLE_COLORS.doctor.background;
  }

  return ROLE_COLORS.default.background;
}

export function getRoleTextColor(roleName: string): string {
  const name = roleName.toLowerCase();

  if (name.includes('shift manager') || name.includes('manager')) {
    return ROLE_COLORS.manager.text;
  }
  if (name.includes('cashier')) {
    return ROLE_COLORS.cashier.text;
  }
  if (name.includes('assistant')) {
    return ROLE_COLORS.assistant.text;
  }
  if (name.includes('cleaner')) {
    return ROLE_COLORS.cleaner.text;
  }
  if (name.includes('nurse')) {
    return ROLE_COLORS.nurse.text;
  }
  if (name.includes('doctor')) {
    return ROLE_COLORS.doctor.text;
  }

  return ROLE_COLORS.default.text;
}

export function formatTimeRange(startTime: string, endTime: string): string {
  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(':');
    const h = parseInt(hours, 10);
    const period = h >= 12 ? 'PM' : 'AM';
    const hour12 = h % 12 || 12;
    return `${hour12}:${minutes} ${period}`;
  };

  const startMinutes = parseTimeToMinutes(startTime);
  const endMinutes = parseTimeToMinutes(endTime);
  const isOvernight = endMinutes <= startMinutes;

  const formattedStart = formatTime(startTime);
  const formattedEnd = formatTime(endTime);

  if (isOvernight) {
    return `${formattedStart} - ${formattedEnd} (+1)`;
  }

  return `${formattedStart} - ${formattedEnd}`;
}

export function getMonthDays(year: number, month: number, weekStartsOn: 0 | 1 = 1): Date[][] {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);

  const startDayOfWeek = firstDay.getDay();
  const adjustedStart = weekStartsOn === 1
    ? (startDayOfWeek === 0 ? 6 : startDayOfWeek - 1)
    : startDayOfWeek;

  const weeks: Date[][] = [];
  let currentWeek: Date[] = [];

  for (let i = 0; i < adjustedStart; i++) {
    const prevDate = new Date(year, month, 1 - adjustedStart + i);
    currentWeek.push(prevDate);
  }

  for (let day = 1; day <= lastDay.getDate(); day++) {
    currentWeek.push(new Date(year, month, day));

    if (currentWeek.length === 7) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
  }

  if (currentWeek.length > 0) {
    let nextDay = 1;
    while (currentWeek.length < 7) {
      currentWeek.push(new Date(year, month + 1, nextDay++));
    }
    weeks.push(currentWeek);
  }

  return weeks;
}

/**
 * Builds a CSS background for a cell based on the roles of its shifts.
 * Single role → solid color. Multiple roles → equal-width gradient strips.
 */
export function buildCellBackground(shifts: ShiftAllocation[]): string | undefined {
  if (shifts.length === 0) return undefined;

  const uniqueRoles = getUniqueRoleNames(shifts);

  if (uniqueRoles.length === 1) {
    return getRoleColor(uniqueRoles[0]);
  }

  return buildMultiRoleGradient(uniqueRoles);
}

function getUniqueRoleNames(shifts: ShiftAllocation[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  for (const shift of shifts) {
    if (!seen.has(shift.roleName)) {
      seen.add(shift.roleName);
      result.push(shift.roleName);
    }
  }

  return result;
}

function buildMultiRoleGradient(roleNames: string[]): string {
  const segmentPercent = 100 / roleNames.length;
  const stops: string[] = [];

  roleNames.forEach((roleName, index) => {
    const color = getRoleColor(roleName);
    const segmentStart = index * segmentPercent;
    const segmentEnd = (index + 1) * segmentPercent;
    stops.push(`${color} ${segmentStart}%`);
    stops.push(`${color} ${segmentEnd}%`);
  });

  return `linear-gradient(to right, ${stops.join(', ')})`;
}

export function countShiftsByRole(
  shifts: ShiftAllocation[]
): Map<string, { count: number; color: string }> {
  const counts = new Map<string, { count: number; color: string }>();

  shifts.forEach((shift) => {
    const existing = counts.get(shift.roleName);
    if (existing) {
      existing.count++;
    } else {
      counts.set(shift.roleName, {
        count: 1,
        color: getRoleColor(shift.roleName),
      });
    }
  });

  return counts;
}
