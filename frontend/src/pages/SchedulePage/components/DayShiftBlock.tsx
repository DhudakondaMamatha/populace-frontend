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
  const breaks = shift.breaks ?? [];

  // Build segments: alternating work and break periods
  const segments: { type: 'work' | 'break'; percent: number; minutes: number }[] = [];

  if (hasBreak && breaks.length > 0) {
    let cursor = shiftStart;
    for (const brk of breaks) {
      const brkStart = parseTimeToHours(brk.startTime);
      const brkEnd = parseTimeToHours(brk.endTime);
      const brkMinutes = Math.round((brkEnd - brkStart) * 60);
      // Work segment before this break
      const workBefore = brkStart - cursor;
      if (workBefore > 0) {
        segments.push({ type: 'work', percent: (workBefore / shiftDuration) * 100, minutes: 0 });
      }
      // Break segment
      segments.push({ type: 'break', percent: ((brkEnd - brkStart) / shiftDuration) * 100, minutes: brkMinutes });
      cursor = brkEnd;
    }
    // Work segment after last break
    const workAfter = (shiftStart + shiftDuration) - cursor;
    if (workAfter > 0) {
      segments.push({ type: 'work', percent: (workAfter / shiftDuration) * 100, minutes: 0 });
    }
  } else {
    // No breaks — single work segment
    segments.push({ type: 'work', percent: 100, minutes: 0 });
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
      {/* Work and break segments */}
      <div className={styles.segments}>
        {segments.map((seg, i) =>
          seg.type === 'work' ? (
            <div
              key={i}
              className={styles.workSegment}
              style={{ width: `${seg.percent}%`, backgroundColor }}
            />
          ) : (
            <div
              key={i}
              className={styles.breakSegment}
              style={{ width: `${seg.percent}%` }}
              title={`Break: ${seg.minutes} min`}
            >
              <span className={styles.breakText}>Break</span>
            </div>
          )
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
