import { useRef, useCallback, useEffect } from 'react';
import { StaffSchedule, ShiftAllocation } from '../../../models/schedule.types';
import { useScheduleStore } from '../../../stores';
import { StaffRow } from './StaffRow';
import { DayShiftBlock } from './DayShiftBlock';
import { SelectionOverlay } from './SelectionOverlay';
import { SCHEDULE_LAYOUT, getLayoutCSSVars } from '../layout.constants';
import { groupOverlappingShifts } from '../utils/schedule.utils';
import {
  SelectionPoint,
  ViewScrollConfig,
  calculateMinutesFromMousePosition,
  snapMinutesToQuarterHour,
  clampMinutesToDayBounds,
  calculateOverlayPosition,
} from '../utils/selectionHelpers';
import gridStyles from './ScheduleGrid.module.css';
import styles from './DayView.module.css';

interface DayViewProps {
  staffSchedules: StaffSchedule[];
  isSelecting: boolean;
  selectedStaffId: number | null;
  selectionStartPoint: SelectionPoint | null;
  selectionEndPoint: SelectionPoint | null;
  onSelectionStart: (point: SelectionPoint, config: ViewScrollConfig) => void;
  onSelectionUpdate: (point: SelectionPoint) => void;
  onSelectionEnd: () => void;
  setScrollContainerRef: (element: HTMLDivElement | null) => void;
  viewScrollConfig: ViewScrollConfig;
}

export function DayView({
  staffSchedules,
  isSelecting,
  selectedStaffId,
  selectionStartPoint,
  selectionEndPoint,
  onSelectionStart,
  setScrollContainerRef,
  viewScrollConfig,
}: DayViewProps) {
  const { selectedDate } = useScheduleStore();
  const timelineRefs = useRef<Map<number, HTMLDivElement>>(new Map());
  const scrollWrapperRef = useRef<HTMLDivElement | null>(null);

  const { TIMELINE_START_HOUR, TIMELINE_END_HOUR, HOUR_WIDTH } = SCHEDULE_LAYOUT;
  const totalHours = TIMELINE_END_HOUR - TIMELINE_START_HOUR + 1;
  const timelineWidth = totalHours * HOUR_WIDTH;

  const hours: number[] = [];
  for (let hour = TIMELINE_START_HOUR; hour <= TIMELINE_END_HOUR; hour++) {
    hours.push(hour);
  }

  useEffect(() => {
    setScrollContainerRef(scrollWrapperRef.current);
  }, [setScrollContainerRef]);

  function getShiftsForDate(staff: StaffSchedule): ShiftAllocation[] {
    return staff.shifts.filter((shift) => shift.date === selectedDate);
  }

  function renderShifts(shifts: ShiftAllocation[]) {
    if (shifts.length === 0) {
      return null;
    }

    const shiftGroups = groupOverlappingShifts(shifts);

    return shiftGroups.map((group) => (
      <DayShiftBlock
        key={group.shifts[0].id}
        shift={group.shifts[0]}
        startHour={TIMELINE_START_HOUR}
        hourWidth={HOUR_WIDTH}
        column={group.column}
        totalColumns={group.totalColumns}
      />
    ));
  }

  function setTimelineRef(staffId: number, element: HTMLDivElement | null) {
    if (element) {
      timelineRefs.current.set(staffId, element);
    } else {
      timelineRefs.current.delete(staffId);
    }
  }

  const handleMouseDownOnTimeline = useCallback(
    (staffId: number, mouseEvent: React.MouseEvent<HTMLDivElement>, shifts: ShiftAllocation[]) => {
      const timelineElement = timelineRefs.current.get(staffId);
      if (!timelineElement) {
        return;
      }

      const containerRect = timelineElement.getBoundingClientRect();
      const rawMinutes = calculateMinutesFromMousePosition(
        mouseEvent.clientX,
        containerRect
      );
      const snappedMinutes = snapMinutesToQuarterHour(rawMinutes);
      const clampedMinutes = clampMinutesToDayBounds(snappedMinutes);

      const existingAllocations = shifts.map((s) => ({
        id: s.id,
        shiftId: s.shiftId,
        siteId: s.siteId,
        siteName: s.siteName,
        roleId: s.roleId,
        roleName: s.roleName,
        startTime: s.startTime,
        endTime: s.endTime,
      }));

      const selectionPoint: SelectionPoint = {
        staffId,
        date: selectedDate,
        minutesFromStartOfDay: clampedMinutes,
        existingAllocations: existingAllocations.length > 0 ? existingAllocations : undefined,
      };

      onSelectionStart(selectionPoint, viewScrollConfig);
    },
    [selectedDate, onSelectionStart, viewScrollConfig]
  );

  function shouldShowSelectionOverlay(staffId: number): boolean {
    if (!isSelecting) {
      return false;
    }
    if (selectedStaffId !== staffId) {
      return false;
    }
    if (!selectionStartPoint) {
      return false;
    }
    if (!selectionEndPoint) {
      return false;
    }
    if (selectionStartPoint.minutesFromStartOfDay === undefined) {
      return false;
    }
    if (selectionEndPoint.minutesFromStartOfDay === undefined) {
      return false;
    }
    return true;
  }

  function getOverlayPositionForStaff(
    staffId: number
  ): { leftPosition: number; width: number } | null {
    if (!shouldShowSelectionOverlay(staffId)) {
      return null;
    }
    if (!selectionStartPoint) {
      return null;
    }
    if (!selectionEndPoint) {
      return null;
    }
    if (selectionStartPoint.minutesFromStartOfDay === undefined) {
      return null;
    }
    if (selectionEndPoint.minutesFromStartOfDay === undefined) {
      return null;
    }

    return calculateOverlayPosition(
      selectionStartPoint.minutesFromStartOfDay,
      selectionEndPoint.minutesFromStartOfDay
    );
  }

  return (
    <div className={gridStyles.scheduleContainer} style={getLayoutCSSVars()}>
      <div
        ref={scrollWrapperRef}
        className={gridStyles.scheduleScrollWrapper}
      >
        <div className={`${gridStyles.scheduleHeader} ${gridStyles.dayLayout}`}>
          <div className={gridStyles.staffColumnHeader} />
          <div
            className={gridStyles.timelineHeader}
            style={{ width: `${timelineWidth}px` }}
          >
            {hours.map((hour) => (
              <div
                key={hour}
                className={gridStyles.timelineLabel}
                style={{ width: `${HOUR_WIDTH}px` }}
              >
                {String(hour).padStart(2, '0')}:00
              </div>
            ))}
          </div>
        </div>

        <div className={gridStyles.scheduleBody}>
          {staffSchedules.map((staff) => {
            const dayShifts = getShiftsForDate(staff);
            const overlayPosition = getOverlayPositionForStaff(staff.staffId);

            return (
              <div
                key={staff.staffId}
                className={`${gridStyles.scheduleRow} ${gridStyles.dayLayout}`}
              >
                <div className={gridStyles.staffColumn}>
                  <StaffRow staff={staff} />
                </div>
                <div
                  ref={(element) => setTimelineRef(staff.staffId, element)}
                  className={gridStyles.timelineContent}
                  style={{
                    width: `${timelineWidth}px`,
                    cursor: 'crosshair',
                    userSelect: isSelecting ? 'none' : 'auto',
                  }}
                  onMouseDown={(event) =>
                    handleMouseDownOnTimeline(staff.staffId, event, dayShifts)
                  }
                >
                  <div className={gridStyles.timelineGridLines}>
                    {hours.map((hour) => (
                      <div
                        key={hour}
                        className={gridStyles.timelineGridLine}
                        style={{
                          left: `${(hour - TIMELINE_START_HOUR) * HOUR_WIDTH}px`,
                        }}
                      />
                    ))}
                  </div>
                  <div className={styles.shiftsLayer}>{renderShifts(dayShifts)}</div>
                  {overlayPosition && (
                    <SelectionOverlay
                      leftPosition={overlayPosition.leftPosition}
                      width={overlayPosition.width}
                    />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
