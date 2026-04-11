import { useCallback, useRef, useEffect } from 'react';
import { StaffSchedule, ShiftAllocation } from '../../../models/schedule.types';
import { useScheduleStore } from '../../../stores';
import { StaffRow } from './StaffRow';
import { WeekShiftCell } from './WeekShiftCell';
import { getLayoutCSSVars, SCHEDULE_LAYOUT } from '../layout.constants';
import { SelectionPoint, ViewScrollConfig } from '../utils/selectionHelpers';
import { format, parseISO, getDaysInMonth, startOfMonth, addDays, getDay } from 'date-fns';
import gridStyles from './ScheduleGrid.module.css';
import styles from './MonthView.module.css';

interface MonthViewProps {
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

const WEEKDAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function MonthView({
  staffSchedules,
  isSelecting,
  selectedStaffId,
  selectionStartPoint,
  selectionEndPoint,
  onSelectionStart,
  setScrollContainerRef,
  viewScrollConfig,
}: MonthViewProps) {
  const { selectedDate } = useScheduleStore();
  const scrollWrapperRef = useRef<HTMLDivElement | null>(null);

  const currentDate = parseISO(selectedDate);
  const daysInMonth = getDaysInMonth(currentDate);
  const monthStart = startOfMonth(currentDate);

  const monthDates: Date[] = [];
  for (let dayIndex = 0; dayIndex < daysInMonth; dayIndex++) {
    monthDates.push(addDays(monthStart, dayIndex));
  }

  const monthDateStrings = monthDates.map((date) => format(date, 'yyyy-MM-dd'));

  useEffect(() => {
    setScrollContainerRef(scrollWrapperRef.current);
  }, [setScrollContainerRef]);

  function getShiftsForDate(staff: StaffSchedule, dateString: string): ShiftAllocation[] {
    return staff.shifts.filter((shift) => shift.date === dateString);
  }

  const dayColumnWidth = SCHEDULE_LAYOUT.DAY_COLUMN_MIN_WIDTH;
  const totalDaysWidth = daysInMonth * dayColumnWidth;

  const handleMouseDownOnCell = useCallback(
    (staffId: number, dateString: string, shifts: ShiftAllocation[]) => {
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
        date: dateString,
        existingAllocations: existingAllocations.length > 0 ? existingAllocations : undefined,
      };
      onSelectionStart(selectionPoint, viewScrollConfig);
    },
    [onSelectionStart, viewScrollConfig]
  );

  function isCellSelected(staffId: number, dateString: string): boolean {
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

    const startDate = selectionStartPoint.date;
    const endDate = selectionEndPoint.date;

    const normalizedStartDate = startDate <= endDate ? startDate : endDate;
    const normalizedEndDate = startDate <= endDate ? endDate : startDate;

    const isInRange =
      dateString >= normalizedStartDate && dateString <= normalizedEndDate;

    return isInRange;
  }

  return (
    <div className={gridStyles.scheduleContainer} style={getLayoutCSSVars()}>
      <div
        ref={scrollWrapperRef}
        className={gridStyles.scheduleScrollWrapper}
      >
        <div className={styles.monthHeader}>
          <div className={styles.staffColumnFixed} />
          <div className={styles.daysContainer} style={{ width: `${totalDaysWidth}px` }}>
            {monthDates.map((date, index) => {
              const dayOfWeek = getDay(date);
              const isWeekendDay = dayOfWeek === 0 || dayOfWeek === 6;
              const headerClassName = isWeekendDay
                ? `${styles.dayHeader} ${styles.weekend}`
                : styles.dayHeader;

              return (
                <div
                  key={index}
                  className={headerClassName}
                  style={{ width: `${dayColumnWidth}px` }}
                >
                  <div className={styles.dayName}>{WEEKDAY_NAMES[dayOfWeek]}</div>
                  <div className={styles.dayNumber}>{format(date, 'd')}</div>
                </div>
              );
            })}
          </div>
        </div>

        <div className={gridStyles.scheduleBody}>
          {staffSchedules.map((staff) => (
            <div key={staff.staffId} className={styles.monthRow}>
              <div className={styles.staffColumnFixed}>
                <StaffRow staff={staff} />
              </div>
              <div
                className={styles.daysContainer}
                style={{ width: `${totalDaysWidth}px` }}
              >
                {monthDateStrings.map((dateString, index) => {
                  const dayOfWeek = getDay(monthDates[index]);
                  const isWeekendDay = dayOfWeek === 0 || dayOfWeek === 6;
                  const cellClassName = isWeekendDay
                    ? `${styles.dayCell} ${styles.weekend}`
                    : styles.dayCell;
                  const isSelected = isCellSelected(staff.staffId, dateString);
                  const cellShifts = getShiftsForDate(staff, dateString);

                  return (
                    <div
                      key={dateString}
                      className={cellClassName}
                      style={{
                        width: `${dayColumnWidth}px`,
                        position: 'relative',
                        cursor: 'crosshair',
                        userSelect: isSelecting ? 'none' : 'auto',
                      }}
                      onMouseDown={() =>
                        handleMouseDownOnCell(staff.staffId, dateString, cellShifts)
                      }
                    >
                      <WeekShiftCell shifts={cellShifts} />
                      {isSelected && (
                        <div
                          style={{
                            position: 'absolute',
                            inset: '2px',
                            backgroundColor: 'rgba(59, 130, 246, 0.25)',
                            border: '2px dashed rgb(59, 130, 246)',
                            borderRadius: '4px',
                            pointerEvents: 'none',
                            zIndex: 10,
                          }}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
