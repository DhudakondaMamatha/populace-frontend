import { ShiftAllocation } from '../../../models/schedule.types';
import styles from './ShiftBlock.module.css';

interface ShiftBlockProps {
  shift: ShiftAllocation;
  startHour: number;
  hourWidth: number;
}

function getRoleColor(roleName: string): string {
  const name = roleName.toLowerCase();

  if (name.includes('shift manager') || name.includes('manager')) {
    return 'var(--role-shift-manager)';
  }
  if (name.includes('cashier')) {
    return 'var(--role-cashier)';
  }
  if (name.includes('assistant')) {
    return 'var(--role-assistant)';
  }

  return 'var(--role-assistant)';
}

function parseTime(timeStr: string): number {
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours + minutes / 60;
}

export function ShiftBlock({ shift, startHour, hourWidth }: ShiftBlockProps) {
  const shiftStart = parseTime(shift.startTime);
  const shiftEnd = parseTime(shift.endTime);

  const left = (shiftStart - startHour) * hourWidth;
  const width = (shiftEnd - shiftStart) * hourWidth;

  const backgroundColor = getRoleColor(shift.roleName);

  return (
    <div
      className={styles.block}
      style={{ left: `${left}px`, width: `${width}px`, backgroundColor }}
    >
      {shift.breakMinutes > 0 && (
        <div className={styles.breakIndicator}>
          Break - {shift.breakMinutes} min
        </div>
      )}
    </div>
  );
}
