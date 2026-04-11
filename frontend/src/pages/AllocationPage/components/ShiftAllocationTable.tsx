import { Shift } from '../../../models/shift.types';
import { AdminOnly } from '../../../components/permissions/AdminOnly';
import styles from './ShiftAllocationTable.module.css';

type ShiftStatus = 'open' | 'partially_filled' | 'filled' | 'cancelled';

interface ShiftAllocationTableProps {
  shifts: Shift[];
  onManualAssign: (shiftId: number) => void;
  onViewAllocations: (shiftId: number) => void;
  onReallocate: (shiftId: number) => void;
}

function getShiftStatus(shift: Shift): ShiftStatus {
  if (shift.status === 'cancelled') return 'cancelled';
  const allocated = shift.staffAllocated || 0;
  const required = shift.staffRequired || 1;
  if (allocated >= required) return 'filled';
  if (allocated > 0) return 'partially_filled';
  return 'open';
}

function getStatusLabel(status: ShiftStatus): string {
  switch (status) {
    case 'filled': return 'Filled';
    case 'partially_filled': return 'Partial';
    case 'open': return 'Open';
    case 'cancelled': return 'Cancelled';
  }
}

function getStatusClass(status: ShiftStatus): string {
  switch (status) {
    case 'filled': return styles.statusFilled;
    case 'partially_filled': return styles.statusPartial;
    case 'open': return styles.statusOpen;
    case 'cancelled': return styles.statusCancelled;
  }
}

export function ShiftAllocationTable({
  shifts,
  onManualAssign,
  onViewAllocations,
  onReallocate,
}: ShiftAllocationTableProps) {
  if (shifts.length === 0) {
    return (
      <div className={styles.emptyState}>
        No shifts found for selected date range
      </div>
    );
  }

  return (
    <div className={styles.tableWrapper}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Site</th>
            <th>Role</th>
            <th>Date</th>
            <th>Time</th>
            <th>Required</th>
            <th>Allocated</th>
            <th>Status</th>
            <AdminOnly>
              <th className={styles.actionsHeader}>Actions</th>
            </AdminOnly>
          </tr>
        </thead>
        <tbody>
          {shifts.map((shift) => {
            const status = getShiftStatus(shift);
            const allocated = shift.staffAllocated || 0;
            const required = shift.staffRequired || 1;
            const canAssign = status !== 'cancelled' && allocated < required;
            const hasAllocations = allocated > 0;

            return (
              <tr key={shift.id} className={status === 'cancelled' ? styles.cancelledRow : ''}>
                <td>{shift.siteName}</td>
                <td>{shift.roleName}</td>
                <td>{shift.shiftDate}</td>
                <td>{shift.startTime} – {shift.endTime}</td>
                <td className={styles.centered}>{required}</td>
                <td className={styles.centered}>{allocated}</td>
                <td>
                  <span className={`${styles.statusBadge} ${getStatusClass(status)}`}>
                    {getStatusLabel(status)}
                  </span>
                </td>
                <AdminOnly>
                  <td className={styles.actionsCell}>
                    {status !== 'cancelled' && (
                      <div className={styles.actionButtons}>
                        <button
                          className={styles.assignButton}
                          onClick={() => onManualAssign(shift.id)}
                          disabled={!canAssign}
                          title={canAssign ? 'Manually assign staff' : 'Shift is fully allocated'}
                        >
                          Assign
                        </button>
                        <button
                          className={styles.viewButton}
                          onClick={() => onViewAllocations(shift.id)}
                          disabled={!hasAllocations}
                          title={hasAllocations ? 'View allocations' : 'No allocations'}
                        >
                          View
                        </button>
                        <button
                          className={styles.reallocateButton}
                          onClick={() => onReallocate(shift.id)}
                          disabled={!hasAllocations}
                          title={hasAllocations ? 'Reallocate shift' : 'No allocations to reallocate'}
                        >
                          Reallocate
                        </button>
                      </div>
                    )}
                  </td>
                </AdminOnly>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
