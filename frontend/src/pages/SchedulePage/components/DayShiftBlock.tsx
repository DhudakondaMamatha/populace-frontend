import { ShiftAllocation } from '../../../models/schedule.types';
import { getRoleColor, getRoleTextColor, formatTimeRange } from '../utils/schedule.utils';
import styles from './DayShiftBlock.module.css';

interface DayShiftBlockProps {
  shift: ShiftAllocation;
  startHour: number;
  hourWidth: number;
  column: number;
  totalColumns: number;
}

function parseTimeToHours(timeStr: string): number {
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours + minutes / 60;
}

function calculateShiftDuration(startTime: string, endTime: string): { start: number; end: number; duration: number; isOvernight: boolean } {
  const start = parseTimeToHours(startTime);
  let end = parseTimeToHours(endTime);

  // Handle overnight shifts (end time is next day)
  const isOvernight = end <= start;
  if (isOvernight) {
    end += 24; // Extend to next day for calculation
  }

  return {
    start,
    end,
    duration: end - start,
    isOvernight,
  };
}

export function DayShiftBlock({
  shift,
  startHour,
  hourWidth,
  column,
  totalColumns,
}: DayShiftBlockProps) {
  const { start: shiftStart, duration: shiftDuration, isOvernight } = calculateShiftDuration(
    shift.startTime,
    shift.endTime
  );

  const left = (shiftStart - startHour) * hourWidth;
  const totalWidth = shiftDuration * hourWidth;

  const backgroundColor = getRoleColor(shift.roleName);
  const textColor = getRoleTextColor(shift.roleName);
  const timeRange = formatTimeRange(shift.startTime, shift.endTime);

  const heightPercent = 100 / totalColumns;
  const topPercent = column * heightPercent;

  const hasBreak = shift.breakMinutes > 0;

  // Use actual break start/end times from API; fall back to centred position if absent
  let workBeforePercent: number;
  let breakWidthPercent: number;
  let workAfterPercent: number;

  if (hasBreak && shift.breakStartTime && shift.breakEndTime) {
    const breakStart = parseTimeToHours(shift.breakStartTime);
    const breakEnd   = parseTimeToHours(shift.breakEndTime);
    const workBefore = breakStart - shiftStart;
    const breakHours = breakEnd - breakStart;
    const workAfter  = (shiftStart + shiftDuration) - breakEnd;
    workBeforePercent = (workBefore / shiftDuration) * 100;
    breakWidthPercent = (breakHours / shiftDuration) * 100;
    workAfterPercent  = (workAfter  / shiftDuration) * 100;
  } else {
    const breakHours = shift.breakMinutes / 60;
    const workBefore = hasBreak ? (shiftDuration - breakHours) / 2 : shiftDuration;
    workBeforePercent = hasBreak ? (workBefore / shiftDuration) * 100 : 100;
    breakWidthPercent = hasBreak ? (breakHours  / shiftDuration) * 100 : 0;
    workAfterPercent  = workBeforePercent;
  }

  return (
    <div
      className={styles.block}
      style={{
        left: `${left}px`,
        width: `${totalWidth}px`,
        top: `${topPercent}%`,
        height: `${heightPercent}%`,
      }}
    >
      {/* Work segments and break segment */}
      <div className={styles.segments}>
        {/* Work before break */}
        <div
          className={styles.workSegment}
          style={{
            width: `${workBeforePercent}%`,
            backgroundColor,
          }}
        />
        {/* Break segment */}
        {hasBreak && (
          <div
            className={styles.breakSegment}
            style={{ width: `${breakWidthPercent}%` }}
            title={`Break: ${shift.breakMinutes} min`}
          >
            <span className={styles.breakText}>Break</span>
          </div>
        )}
        {/* Work after break */}
        {hasBreak && (
          <div
            className={styles.workSegment}
            style={{
              width: `${workAfterPercent}%`,
              backgroundColor,
            }}
          />
        )}
      </div>

      {/* Content overlay */}
      <div className={styles.content} style={{ color: textColor }}>
        <div className={styles.roleName}>
          {shift.roleName}
          {isOvernight && <span className={styles.overnightBadge} title="Continues to next day">+1</span>}
        </div>
        <div className={styles.timeRange}>{timeRange}</div>
        {hasBreak && (
          <div className={styles.breakInfo}>Break: {shift.breakMinutes}m</div>
        )}
      </div>
    </div>
  );
}
