import { useEffect, useState, useCallback, useRef } from 'react';
import { useScheduleStore, useSitesStore, useRolesStore } from '../../stores';
import { ScheduleHeader } from './components/ScheduleHeader';
import { ScheduleFilterBar } from './components/ScheduleFilterBar';
import { DayView } from './components/DayView';
import { WeekView } from './components/WeekView';
import { MonthView } from './components/MonthView';
import { ScheduleAllocationModal } from './components/ScheduleAllocationModal';
import { ScheduleRole } from '../../models/schedule.types';
import {
  SelectionState,
  SelectionPoint,
  ViewScrollConfig,
  createInitialSelectionState,
  convertMinutesToTimeString,
  normalizeDateRange,
  isMouseInLeftScrollZone,
  isMouseInRightScrollZone,
  calculateScrollSpeedFromDistance,
  clampScrollPosition,
  calculateCellIndexFromMousePosition,
  calculateMinutesFromMousePositionWithScroll,
  snapMinutesToQuarterHour,
  clampMinutesToDayBounds,
} from './utils/selectionHelpers';
import { SCHEDULE_LAYOUT } from './layout.constants';
import { format, addDays, startOfWeek, startOfMonth, getDaysInMonth, parseISO } from 'date-fns';
import styles from './SchedulePage.module.css';

interface CellSelectionContext {
  startDate: string;
  endDate: string;
  startTime?: string;
  endTime?: string;
  siteId?: number;
  roleId?: number;
  staffId: number;
  staffName: string;
  staffRoles: ScheduleRole[];
  existingAllocations?: { id: number; shiftId: number; siteId: number; siteName: string; roleId: number; roleName: string; startTime: string; endTime: string }[];
}

export function SchedulePage() {
  const {
    viewMode,
    staffSchedules,
    loading,
    error,
    fetchScheduleData,
    dateRange,
    filters,
    setFilters,
    clearFilters,
    selectedDate,
  } = useScheduleStore();

  const { sites, fetchSites } = useSitesStore();
  const { roles, fetchRoles } = useRolesStore();

  const [selectionState, setSelectionState] = useState<SelectionState>(
    createInitialSelectionState()
  );
  const [isAllocationModalOpen, setIsAllocationModalOpen] = useState(false);
  const [cellSelectionContext, setCellSelectionContext] =
    useState<CellSelectionContext | null>(null);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const scrollAnimationFrameRef = useRef<number | null>(null);
  const lastMouseClientXRef = useRef<number | null>(null);
  const currentScrollDirectionRef = useRef<'left' | 'right' | null>(null);
  const viewScrollConfigRef = useRef<ViewScrollConfig | null>(null);

  useEffect(() => {
    fetchSites({ status: 'active' });
    fetchRoles({ status: 'active' });
  }, [fetchSites, fetchRoles]);

  useEffect(() => {
    fetchScheduleData();
  }, [dateRange.start, dateRange.end, filters, fetchScheduleData]);

  function clearSelectionState() {
    setSelectionState(createInitialSelectionState());
  }

  function stopAutoScroll() {
    if (scrollAnimationFrameRef.current !== null) {
      cancelAnimationFrame(scrollAnimationFrameRef.current);
      scrollAnimationFrameRef.current = null;
    }
    currentScrollDirectionRef.current = null;
  }

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        stopAutoScroll();
        clearSelectionState();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  function getDateStringFromCellIndex(cellIndex: number): string {
    if (viewMode === 'week') {
      const weekStart = startOfWeek(new Date(selectedDate), { weekStartsOn: 1 });
      const targetDate = addDays(weekStart, cellIndex);
      return format(targetDate, 'yyyy-MM-dd');
    }

    if (viewMode === 'month') {
      const monthStart = startOfMonth(parseISO(selectedDate));
      const targetDate = addDays(monthStart, cellIndex);
      return format(targetDate, 'yyyy-MM-dd');
    }

    return selectedDate;
  }

  function updateSelectionFromCurrentMousePosition() {
    const scrollContainer = scrollContainerRef.current;
    const lastMouseClientX = lastMouseClientXRef.current;
    const viewScrollConfig = viewScrollConfigRef.current;

    if (scrollContainer === null) {
      return;
    }
    if (lastMouseClientX === null) {
      return;
    }
    if (viewScrollConfig === null) {
      return;
    }

    const containerRect = scrollContainer.getBoundingClientRect();
    const scrollLeft = scrollContainer.scrollLeft;

    if (viewMode === 'day') {
      updateDayViewSelectionFromMouse(
        lastMouseClientX,
        containerRect,
        scrollLeft
      );
    } else {
      updateDateViewSelectionFromMouse(
        lastMouseClientX,
        containerRect,
        scrollLeft,
        viewScrollConfig
      );
    }
  }

  function updateDayViewSelectionFromMouse(
    mouseClientX: number,
    containerRect: DOMRect,
    scrollLeft: number
  ) {
    const rawMinutes = calculateMinutesFromMousePositionWithScroll(
      mouseClientX,
      containerRect,
      scrollLeft
    );
    const snappedMinutes = snapMinutesToQuarterHour(rawMinutes);
    const clampedMinutes = clampMinutesToDayBounds(snappedMinutes);

    setSelectionState((previousState) => {
      if (!previousState.isSelecting) {
        return previousState;
      }
      if (previousState.selectedStaffId === null) {
        return previousState;
      }

      const newEndPoint: SelectionPoint = {
        staffId: previousState.selectedStaffId,
        date: selectedDate,
        minutesFromStartOfDay: clampedMinutes,
      };

      return {
        ...previousState,
        selectionEndPoint: newEndPoint,
      };
    });
  }

  function updateDateViewSelectionFromMouse(
    mouseClientX: number,
    containerRect: DOMRect,
    scrollLeft: number,
    viewScrollConfig: ViewScrollConfig
  ) {
    const cellIndex = calculateCellIndexFromMousePosition(
      mouseClientX,
      containerRect,
      scrollLeft,
      viewScrollConfig.cellWidth,
      viewScrollConfig.staffColumnWidth,
      viewScrollConfig.totalCells
    );

    const dateString = getDateStringFromCellIndex(cellIndex);

    setSelectionState((previousState) => {
      if (!previousState.isSelecting) {
        return previousState;
      }
      if (previousState.selectedStaffId === null) {
        return previousState;
      }

      const currentEndDate = previousState.selectionEndPoint?.date;
      if (currentEndDate === dateString) {
        return previousState;
      }

      const newEndPoint: SelectionPoint = {
        staffId: previousState.selectedStaffId,
        date: dateString,
      };

      return {
        ...previousState,
        selectionEndPoint: newEndPoint,
      };
    });
  }

  function performAutoScrollStep(direction: 'left' | 'right') {
    const scrollContainer = scrollContainerRef.current;
    const lastMouseClientX = lastMouseClientXRef.current;

    if (scrollContainer === null) {
      stopAutoScroll();
      return;
    }
    if (lastMouseClientX === null) {
      stopAutoScroll();
      return;
    }

    const containerRect = scrollContainer.getBoundingClientRect();
    const speed = calculateScrollSpeedFromDistance(
      lastMouseClientX,
      containerRect,
      direction
    );

    if (speed === 0) {
      stopAutoScroll();
      return;
    }

    const currentScrollLeft = scrollContainer.scrollLeft;
    const scrollWidth = scrollContainer.scrollWidth;
    const containerWidth = scrollContainer.clientWidth;
    const maximumScroll = scrollWidth - containerWidth;

    let newScrollLeft: number;
    if (direction === 'left') {
      newScrollLeft = currentScrollLeft - speed;
    } else {
      newScrollLeft = currentScrollLeft + speed;
    }

    const clampedScrollLeft = clampScrollPosition(newScrollLeft, 0, maximumScroll);
    scrollContainer.scrollLeft = clampedScrollLeft;

    updateSelectionFromCurrentMousePosition();

    scrollAnimationFrameRef.current = requestAnimationFrame(() => {
      performAutoScrollStep(direction);
    });
  }

  function startAutoScroll(direction: 'left' | 'right') {
    if (currentScrollDirectionRef.current === direction) {
      return;
    }

    if (currentScrollDirectionRef.current !== null) {
      stopAutoScroll();
    }

    currentScrollDirectionRef.current = direction;
    scrollAnimationFrameRef.current = requestAnimationFrame(() => {
      performAutoScrollStep(direction);
    });
  }

  function evaluateAutoScrollState(mouseClientX: number) {
    const scrollContainer = scrollContainerRef.current;

    if (scrollContainer === null) {
      return;
    }

    const containerRect = scrollContainer.getBoundingClientRect();

    const isInLeftZone = isMouseInLeftScrollZone(mouseClientX, containerRect);
    const isInRightZone = isMouseInRightScrollZone(mouseClientX, containerRect);

    if (isInLeftZone) {
      startAutoScroll('left');
      return;
    }

    if (isInRightZone) {
      startAutoScroll('right');
      return;
    }

    stopAutoScroll();
  }

  function handleDocumentMouseMove(event: MouseEvent) {
    lastMouseClientXRef.current = event.clientX;
    evaluateAutoScrollState(event.clientX);
    updateSelectionFromCurrentMousePosition();
  }

  function handleDocumentMouseUp() {
    stopAutoScroll();
    document.removeEventListener('mousemove', handleDocumentMouseMove);
    document.removeEventListener('mouseup', handleDocumentMouseUp);
    finalizeSelection();
  }

  function resolveTimeFromSelection(
    startPoint: SelectionPoint,
    endPoint: SelectionPoint
  ): { startTime: string; endTime: string } | null {
    // 1. Prefer existing allocation time
    if (startPoint.existingAllocations?.length) {
      // TODO: support multi-allocation selection UI
      const firstAllocation = startPoint.existingAllocations[0];
      return {
        startTime: firstAllocation.startTime,
        endTime: firstAllocation.endTime,
      };
    }

    // 2. Use drag selection time (day view)
    const startMinutes = startPoint.minutesFromStartOfDay;
    const endMinutes = endPoint.minutesFromStartOfDay;
    if (startMinutes !== undefined && endMinutes !== undefined) {
      const normalizedStart = Math.min(startMinutes, endMinutes);
      const normalizedEnd = Math.max(startMinutes, endMinutes);
      return {
        startTime: convertMinutesToTimeString(normalizedStart),
        endTime: convertMinutesToTimeString(normalizedEnd),
      };
    }

    // 3. No time determinable (empty cell in week/month view) — user enters in modal
    return null;
  }

  function finalizeSelection() {
    setSelectionState((previousState) => {
      if (!previousState.isSelecting) {
        return previousState;
      }
      if (!previousState.selectionStartPoint) {
        return createInitialSelectionState();
      }
      if (!previousState.selectionEndPoint) {
        return createInitialSelectionState();
      }

      const startPoint = previousState.selectionStartPoint;
      const endPoint = previousState.selectionEndPoint;

      const resolvedTime = resolveTimeFromSelection(startPoint, endPoint);
      const effectiveEnd = endPoint ?? startPoint;
      const dateRange = normalizeDateRange(startPoint.date, effectiveEnd.date);

      // Look up the selected staff's data
      const selectedStaff = staffSchedules.find(
        (s) => s.staffId === previousState.selectedStaffId
      );
      if (!selectedStaff) {
        return createInitialSelectionState();
      }

      // Collect existing allocations from the start point (clicked cell)
      const existingAllocations = startPoint.existingAllocations;

      // Pre-fill site: filter > existing allocation > undefined
      let prefilledSiteId = filters.siteId ? parseInt(filters.siteId) : undefined;
      if (!prefilledSiteId && existingAllocations?.length) {
        prefilledSiteId = existingAllocations[0].siteId;
      }

      // Pre-fill role: filter > existing allocation > staff's single role > undefined
      let prefilledRoleId = filters.roleId ? parseInt(filters.roleId) : undefined;
      if (!prefilledRoleId && existingAllocations?.length) {
        prefilledRoleId = existingAllocations[0].roleId;
      }
      if (!prefilledRoleId && selectedStaff.roles.length === 1) {
        prefilledRoleId = selectedStaff.roles[0].id;
      }

      setCellSelectionContext({
        startDate: dateRange.startDate,
        endDate: dateRange.endDate,
        startTime: resolvedTime?.startTime,
        endTime: resolvedTime?.endTime,
        siteId: prefilledSiteId,
        roleId: prefilledRoleId,
        staffId: selectedStaff.staffId,
        staffName: selectedStaff.staffName,
        staffRoles: selectedStaff.roles,
        existingAllocations,
      });
      setIsAllocationModalOpen(true);

      return createInitialSelectionState();
    });
  }

  const handleSelectionStart = useCallback(
    (point: SelectionPoint, config: ViewScrollConfig) => {
      viewScrollConfigRef.current = config;

      setSelectionState({
        isSelecting: true,
        selectedStaffId: point.staffId,
        selectionStartPoint: point,
        selectionEndPoint: point,
      });

      document.addEventListener('mousemove', handleDocumentMouseMove);
      document.addEventListener('mouseup', handleDocumentMouseUp);
    },
    [selectedDate, viewMode]
  );

  const handleSelectionUpdate = useCallback((point: SelectionPoint) => {
    setSelectionState((previousState) => {
      if (!previousState.isSelecting) {
        return previousState;
      }
      return {
        ...previousState,
        selectionEndPoint: point,
      };
    });
  }, []);

  const handleSelectionEnd = useCallback(() => {
    // Selection end is now handled by document mouseup
  }, []);

  const setScrollContainerRef = useCallback((element: HTMLDivElement | null) => {
    scrollContainerRef.current = element;
  }, []);

  function handleAllocationModalClose() {
    setIsAllocationModalOpen(false);
    setCellSelectionContext(null);
  }

  function handleAllocationComplete() {
    fetchScheduleData();
  }

  const hasActiveFilters = filters.siteId || filters.roleId || filters.resourceName;

  function getDayViewConfig(): ViewScrollConfig {
    const totalHours = SCHEDULE_LAYOUT.TIMELINE_END_HOUR - SCHEDULE_LAYOUT.TIMELINE_START_HOUR + 1;
    return {
      cellWidth: SCHEDULE_LAYOUT.HOUR_WIDTH,
      totalCells: totalHours,
      staffColumnWidth: SCHEDULE_LAYOUT.STAFF_COLUMN_WIDTH,
    };
  }

  function getWeekViewConfig(): ViewScrollConfig {
    return {
      cellWidth: SCHEDULE_LAYOUT.DAY_COLUMN_MIN_WIDTH,
      totalCells: 7,
      staffColumnWidth: SCHEDULE_LAYOUT.STAFF_COLUMN_WIDTH,
    };
  }

  function getMonthViewConfig(): ViewScrollConfig {
    const currentDate = parseISO(selectedDate);
    const daysInMonth = getDaysInMonth(currentDate);
    return {
      cellWidth: SCHEDULE_LAYOUT.DAY_COLUMN_MIN_WIDTH,
      totalCells: daysInMonth,
      staffColumnWidth: SCHEDULE_LAYOUT.STAFF_COLUMN_WIDTH,
    };
  }

  function renderView() {
    if (loading) {
      return <div className={styles.loading}>Loading schedule...</div>;
    }

    if (error) {
      return <div className={styles.error}>{error}</div>;
    }

    if (staffSchedules.length === 0) {
      return <div className={styles.empty}>No schedule data available</div>;
    }

    const selectionProps = {
      isSelecting: selectionState.isSelecting,
      selectedStaffId: selectionState.selectedStaffId,
      selectionStartPoint: selectionState.selectionStartPoint,
      selectionEndPoint: selectionState.selectionEndPoint,
      onSelectionStart: handleSelectionStart,
      onSelectionUpdate: handleSelectionUpdate,
      onSelectionEnd: handleSelectionEnd,
      setScrollContainerRef: setScrollContainerRef,
    };

    if (viewMode === 'day') {
      return (
        <DayView
          staffSchedules={staffSchedules}
          {...selectionProps}
          viewScrollConfig={getDayViewConfig()}
        />
      );
    }

    if (viewMode === 'week') {
      return (
        <WeekView
          staffSchedules={staffSchedules}
          {...selectionProps}
          viewScrollConfig={getWeekViewConfig()}
        />
      );
    }

    if (viewMode === 'month') {
      return (
        <MonthView
          staffSchedules={staffSchedules}
          {...selectionProps}
          viewScrollConfig={getMonthViewConfig()}
        />
      );
    }

    return (
      <WeekView
        staffSchedules={staffSchedules}
        {...selectionProps}
        viewScrollConfig={getWeekViewConfig()}
      />
    );
  }

  return (
    <div className={styles.page}>
      <ScheduleHeader />
      <ScheduleFilterBar
        filters={filters}
        sites={sites}
        roles={roles}
        onFilterChange={setFilters}
        onClearFilters={clearFilters}
        hasActiveFilters={!!hasActiveFilters}
      />
      <div className={styles.content}>{renderView()}</div>

      {cellSelectionContext && (
        <ScheduleAllocationModal
          isOpen={isAllocationModalOpen}
          onClose={handleAllocationModalClose}
          onAllocationComplete={handleAllocationComplete}
          staffId={cellSelectionContext.staffId}
          staffName={cellSelectionContext.staffName}
          staffRoles={cellSelectionContext.staffRoles}
          startDate={cellSelectionContext.startDate}
          endDate={cellSelectionContext.endDate}
          startTime={cellSelectionContext.startTime}
          endTime={cellSelectionContext.endTime}
          prefilledSiteId={cellSelectionContext.siteId}
          prefilledRoleId={cellSelectionContext.roleId}
          existingAllocations={cellSelectionContext.existingAllocations}
        />
      )}
    </div>
  );
}
