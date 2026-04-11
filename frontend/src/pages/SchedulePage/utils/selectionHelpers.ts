import { SCHEDULE_LAYOUT } from '../layout.constants';

export interface SelectionPoint {
  staffId: number;
  date: string;
  minutesFromStartOfDay?: number;
  /** Existing shift allocations on the clicked cell — used to prefill the modal. */
  existingAllocations?: { id: number; shiftId: number; siteId: number; siteName: string; roleId: number; roleName: string; startTime: string; endTime: string }[];
}

export interface SelectionState {
  isSelecting: boolean;
  selectedStaffId: number | null;
  selectionStartPoint: SelectionPoint | null;
  selectionEndPoint: SelectionPoint | null;
}

export interface DateTimeRange {
  startDateTime: string;
  endDateTime: string;
}

export interface ViewScrollConfig {
  cellWidth: number;
  totalCells: number;
  staffColumnWidth: number;
}

export const SCROLL_EDGE_THRESHOLD = 50;
export const MAX_SCROLL_SPEED = 20;

export function createInitialSelectionState(): SelectionState {
  return {
    isSelecting: false,
    selectedStaffId: null,
    selectionStartPoint: null,
    selectionEndPoint: null,
  };
}

export function isMouseInLeftScrollZone(
  mouseClientX: number,
  containerRect: DOMRect
): boolean {
  const distanceFromLeftEdge = mouseClientX - containerRect.left;
  const isInZone = distanceFromLeftEdge < SCROLL_EDGE_THRESHOLD;
  const isInsideContainer = distanceFromLeftEdge >= 0;
  return isInZone && isInsideContainer;
}

export function isMouseInRightScrollZone(
  mouseClientX: number,
  containerRect: DOMRect
): boolean {
  const distanceFromRightEdge = containerRect.right - mouseClientX;
  const isInZone = distanceFromRightEdge < SCROLL_EDGE_THRESHOLD;
  const isInsideContainer = distanceFromRightEdge >= 0;
  return isInZone && isInsideContainer;
}

export function calculateScrollSpeedFromDistance(
  mouseClientX: number,
  containerRect: DOMRect,
  direction: 'left' | 'right'
): number {
  let distanceFromEdge: number;

  if (direction === 'left') {
    distanceFromEdge = mouseClientX - containerRect.left;
  } else {
    distanceFromEdge = containerRect.right - mouseClientX;
  }

  if (distanceFromEdge < 0) {
    return MAX_SCROLL_SPEED;
  }

  if (distanceFromEdge >= SCROLL_EDGE_THRESHOLD) {
    return 0;
  }

  const normalizedDistance = distanceFromEdge / SCROLL_EDGE_THRESHOLD;
  const invertedDistance = 1 - normalizedDistance;
  const speed = invertedDistance * MAX_SCROLL_SPEED;

  return Math.max(0, Math.round(speed));
}

export function clampScrollPosition(
  scrollLeft: number,
  minimumScroll: number,
  maximumScroll: number
): number {
  if (scrollLeft < minimumScroll) {
    return minimumScroll;
  }
  if (scrollLeft > maximumScroll) {
    return maximumScroll;
  }
  return scrollLeft;
}

export function calculateCellIndexFromMousePosition(
  mouseClientX: number,
  containerRect: DOMRect,
  scrollLeft: number,
  cellWidth: number,
  staffColumnWidth: number,
  totalCells: number
): number {
  const offsetFromContainerLeft = mouseClientX - containerRect.left;
  const totalOffset = offsetFromContainerLeft + scrollLeft - staffColumnWidth;
  const cellIndex = Math.floor(totalOffset / cellWidth);

  if (cellIndex < 0) {
    return 0;
  }

  const maxIndex = totalCells - 1;
  if (cellIndex > maxIndex) {
    return maxIndex;
  }

  return cellIndex;
}

export function calculateMinutesFromMousePosition(
  mouseClientX: number,
  containerRect: DOMRect
): number {
  const offsetFromContainerLeft = mouseClientX - containerRect.left;
  const hourWidth = SCHEDULE_LAYOUT.HOUR_WIDTH;
  const startHour = SCHEDULE_LAYOUT.TIMELINE_START_HOUR;

  const totalMinutes = (offsetFromContainerLeft / hourWidth) * 60;
  const minutesFromMidnight = startHour * 60 + totalMinutes;

  return Math.round(minutesFromMidnight);
}

export function calculateMinutesFromMousePositionWithScroll(
  mouseClientX: number,
  containerRect: DOMRect,
  scrollLeft: number
): number {
  const offsetFromContainerLeft = mouseClientX - containerRect.left;
  const totalOffset = offsetFromContainerLeft + scrollLeft;
  const hourWidth = SCHEDULE_LAYOUT.HOUR_WIDTH;
  const startHour = SCHEDULE_LAYOUT.TIMELINE_START_HOUR;

  const totalMinutes = (totalOffset / hourWidth) * 60;
  const minutesFromMidnight = startHour * 60 + totalMinutes;

  return Math.round(minutesFromMidnight);
}

export function snapMinutesToQuarterHour(minutes: number): number {
  const quarterHourIntervals = Math.round(minutes / 15);
  return quarterHourIntervals * 15;
}

export function clampMinutesToDayBounds(minutes: number): number {
  if (minutes < 0) {
    return 0;
  }
  if (minutes > 1440) {
    return 1440;
  }
  return minutes;
}

export function convertMinutesToTimeString(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  const hoursString = String(hours).padStart(2, '0');
  const minutesString = String(minutes).padStart(2, '0');
  return `${hoursString}:${minutesString}`;
}

export function convertSelectionToDateTimeRange(
  selectedDate: string,
  startMinutes: number,
  endMinutes: number
): DateTimeRange {
  const normalizedStartMinutes = Math.min(startMinutes, endMinutes);
  const normalizedEndMinutes = Math.max(startMinutes, endMinutes);

  const startTimeString = convertMinutesToTimeString(normalizedStartMinutes);
  const endTimeString = convertMinutesToTimeString(normalizedEndMinutes);

  const startDateTime = `${selectedDate}T${startTimeString}:00`;
  const endDateTime = `${selectedDate}T${endTimeString}:00`;

  return { startDateTime, endDateTime };
}

export function normalizeDateRange(
  startDate: string,
  endDate: string
): { startDate: string; endDate: string } {
  if (startDate <= endDate) {
    return { startDate, endDate };
  }
  return { startDate: endDate, endDate: startDate };
}

export function convertDateRangeToFullDayDateTime(
  startDate: string,
  endDate: string
): DateTimeRange {
  const normalizedRange = normalizeDateRange(startDate, endDate);

  const startDateTime = `${normalizedRange.startDate}T00:00:00`;
  const endDateTime = `${normalizedRange.endDate}T23:59:00`;

  return { startDateTime, endDateTime };
}

export function calculateOverlayPosition(
  startMinutes: number,
  endMinutes: number
): { leftPosition: number; width: number } {
  const hourWidth = SCHEDULE_LAYOUT.HOUR_WIDTH;
  const startHour = SCHEDULE_LAYOUT.TIMELINE_START_HOUR;

  const normalizedStartMinutes = Math.min(startMinutes, endMinutes);
  const normalizedEndMinutes = Math.max(startMinutes, endMinutes);

  const adjustedStartMinutes = normalizedStartMinutes - startHour * 60;
  const adjustedEndMinutes = normalizedEndMinutes - startHour * 60;

  const leftPosition = (adjustedStartMinutes / 60) * hourWidth;
  const rightPosition = (adjustedEndMinutes / 60) * hourWidth;
  const width = rightPosition - leftPosition;

  return { leftPosition, width };
}
