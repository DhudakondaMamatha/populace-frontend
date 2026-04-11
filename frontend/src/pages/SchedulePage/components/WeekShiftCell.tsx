import { ShiftAllocation } from '../../../models/schedule.types';
import { getRoleTextColor, formatTimeRange, buildCellBackground } from '../utils/schedule.utils';
import styles from './WeekShiftCell.module.css';

interface WeekShiftCellProps {
  shifts: ShiftAllocation[];
  maxVisible?: number;
}

const MAX_VISIBLE_SHIFTS = 3;

export function WeekShiftCell({ shifts, maxVisible = MAX_VISIBLE_SHIFTS }: WeekShiftCellProps) {
  if (shifts.length === 0) {
    return <div className={styles.emptyCell} />;
  }

  const cellBackground = buildCellBackground(shifts);
  const visibleShifts = shifts.slice(0, maxVisible);
  const hiddenCount = shifts.length - maxVisible;

  // Use the first shift's role text color for readability on the background
  const primaryTextColor = getRoleTextColor(shifts[0].roleName);

  return (
    <div
      className={styles.filledCell}
      style={{
        background: cellBackground,
      }}
    >
      {visibleShifts.map((shift) => (
        <ShiftChip key={shift.id} shift={shift} />
      ))}
      {hiddenCount > 0 && (
        <div className={styles.moreIndicator} style={{ color: primaryTextColor }}>
          +{hiddenCount} more
        </div>
      )}
    </div>
  );
}

interface ShiftChipProps {
  shift: ShiftAllocation;
}

function ShiftChip({ shift }: ShiftChipProps) {
  const textColor = getRoleTextColor(shift.roleName);
  const timeRange = formatTimeRange(shift.startTime, shift.endTime);

  return (
    <div className={styles.shiftChip}>
      <div className={styles.shiftDetails} style={{ color: textColor }}>
        <div className={styles.roleName}>{shift.roleName}</div>
        <div className={styles.timeRange}>{timeRange}</div>
      </div>
    </div>
  );
}
