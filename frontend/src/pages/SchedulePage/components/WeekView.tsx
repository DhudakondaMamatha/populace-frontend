import { useCallback, useRef, useEffect } from 'react';
import { StaffSchedule, ShiftAllocation } from '../../../models/schedule.types';
import { useScheduleStore } from '../../../stores';
import { StaffRow } from './StaffRow';
import { ManualAnalysis } from './ManualAnalysis';
import { WeekShiftCell } from './WeekShiftCell';
import { getLayoutCSSVars } from '../layout.constants';
import { SelectionPoint, ViewScrollConfig } from '../utils/selectionHelpers';
import { format, addDays, startOfWeek, isWeekend } from 'date-fns';
import gridStyles from './ScheduleGrid.module.css';
import styles from './WeekView.module.css';

interface WeekViewProps {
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

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function WeekView({
  staffSchedules,
  isSelecting,
  selectedStaffId,
  selectionStartPoint,
  selectionEndPoint,
  onSelectionStart,
  setScrollContainerRef,
  viewScrollConfig,
}: WeekViewProps) {
  const { selectedDate } = useScheduleStore();
  const scrollWrapperRef = useRef<HTMLDivElement | null>(null);

  const weekStart = startOfWeek(new Date(selectedDate), { weekStartsOn: 1 });
  const weekDates = DAYS.map((_, index) => addDays(weekStart, index));
  const weekDateStrings = weekDates.map((date) => format(date, 'yyyy-MM-dd'));

  useEffect(() => {
    setScrollContainerRef(scrollWrapperRef.current);
  }, [setScrollContainerRef]);

  function getShiftsForDate(staff: StaffSchedule, date: Date): ShiftAllocation[] {
    const dateString = format(date, 'yyyy-MM-dd');
    return staff.shifts.filter((shift) => shift.date === dateString);
  }

  function getHeaderClass(date: Date): string {
    const baseClass = gridStyles.dateColumnHeader;
    if (isWeekend(date)) {
      return `${baseClass} ${styles.weekendHeader}`;
    }
    return baseClass;
  }

  function getCellClass(date: Date): string {
    const baseClass = gridStyles.dateColumn;
    if (isWeekend(date)) {
      return `${baseClass} ${styles.weekendCell}`;
    }
    return baseClass;
  }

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
        <div className={`${gridStyles.scheduleHeader} ${gridStyles.weekLayout}`}>
          <div className={gridStyles.staffColumnHeader} />
          {weekDates.map((date, index) => (
            <div key={DAYS[index]} className={getHeaderClass(date)}>
              <div>{DAYS[index]}</div>
              <div className={styles.dateNumber}>{format(date, 'd')}</div>
            </div>
          ))}
          <div className={gridStyles.analysisColumnHeader}>
            <div className={gridStyles.analysisLabel}>
              Manual
              <br />
              Analysis
            </div>
          </div>
        </div>

        <div className={gridStyles.scheduleBody}>
          {staffSchedules.map((staff) => (
            <div
              key={staff.staffId}
              className={`${gridStyles.scheduleRow} ${gridStyles.weekLayout}`}
            >
              <div className={gridStyles.staffColumn}>
                <StaffRow staff={staff} />
              </div>
              {weekDates.map((date, index) => {
                const dateString = weekDateStrings[index];
                const isSelected = isCellSelected(staff.staffId, dateString);
                const cellShifts = getShiftsForDate(staff, date);

                return (
                  <div
                    key={DAYS[index]}
                    className={getCellClass(date)}
                    style={{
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
              <div className={gridStyles.analysisColumn}>
                <ManualAnalysis summary={staff.weeklySummary} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
