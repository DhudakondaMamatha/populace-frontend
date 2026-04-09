import { useEffect, useState, useMemo } from 'react';
import { useShiftsStore, useRolesStore, useSitesStore, useAuthStore, useToastStore } from '../../../stores';
import { PageLoading } from '../../../components/feedback/PageLoading';
import { ErrorMessage } from '../../../components/feedback/ErrorMessage';
import { EmptyState } from '../../../components/feedback/EmptyState';
import { Button } from '../../../components/ui/Button';
import { ConfirmDialog } from '../../../components/ui/ConfirmDialog';
import { AdminOnly } from '../../../components/permissions/AdminOnly';
import { ShiftFormModal } from '../../../pages/ShiftsPage/ShiftFormModal';
import { Shift } from '../../../models/shift.types';
import { isAdmin } from '../../../utils/permissions';
import styles from './ShiftsContent.module.css';

interface ShiftsContentProps {
  onShiftCountChange?: (count: number) => void;
}

export function ShiftsContent({ onShiftCountChange }: ShiftsContentProps) {
  const { user } = useAuthStore();
  const { shifts, isLoading, error, fetchShifts, cancelShift, clearError } = useShiftsStore();
  const { roles, fetchRoles } = useRolesStore();
  const { sites, fetchSites } = useSitesStore();
  const { showSuccess, showError } = useToastStore();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [selectedShift, setSelectedShift] = useState<Shift | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);

  useEffect(() => {
    fetchShifts();
    fetchRoles();
    fetchSites();
  }, [fetchShifts, fetchRoles, fetchSites]);

  useEffect(() => {
    onShiftCountChange?.(shifts.length);
  }, [shifts.length, onShiftCountChange]);

  const sitesMap = useMemo(() => {
    const map = new Map<number, string>();
    sites.forEach(s => map.set(s.id, s.name));
    return map;
  }, [sites]);

  const rolesMap = useMemo(() => {
    const map = new Map<number, string>();
    roles.forEach(r => map.set(r.id, r.name));
    return map;
  }, [roles]);

  function handleAddClick() {
    setSelectedShift(null);
    setIsFormOpen(true);
  }

  function handleCancelClick(shift: Shift) {
    setSelectedShift(shift);
    setIsConfirmOpen(true);
  }

  async function handleConfirmCancel() {
    if (!selectedShift) return;

    setIsCancelling(true);
    try {
      await cancelShift(selectedShift.id);
      showSuccess('Shift cancelled');
      setIsConfirmOpen(false);
      fetchShifts();
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Failed to cancel shift');
    } finally {
      setIsCancelling(false);
    }
  }

  if (isLoading && shifts.length === 0) return <PageLoading />;
  if (error) return <ErrorMessage message={error} onRetry={() => { clearError(); fetchShifts(); }} />;

  return (
    <div className={styles.content}>
      <div className={styles.toolbar}>
        <AdminOnly>
          <Button variant="primary" onClick={handleAddClick}>
            Add Shift
          </Button>
        </AdminOnly>
      </div>

      {shifts.length === 0 ? (
        <EmptyState message="No shifts yet. Add your first shift to complete setup." />
      ) : (
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Date</th>
                <th>Time</th>
                <th>Site</th>
                <th>Role</th>
                <th>Status</th>
                {isAdmin(user) && <th className={styles.actionsHeader}>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {shifts.slice(0, 20).map((shift) => (
                <tr key={shift.id}>
                  <td>{formatDate(shift.shiftDate)}</td>
                  <td>{shift.startTime} - {shift.endTime}</td>
                  <td>{sitesMap.get(shift.siteId) || '-'}</td>
                  <td>{rolesMap.get(shift.roleId) || '-'}</td>
                  <td>
                    <span className={getStatusClass(shift.status, styles)}>
                      {formatStatus(shift.status)}
                    </span>
                  </td>
                  {isAdmin(user) && (
                    <td className={styles.actions}>
                      {shift.status !== 'cancelled' && (
                        <button
                          className={`${styles.actionButton} ${styles.danger}`}
                          onClick={() => handleCancelClick(shift)}
                          title="Cancel shift"
                        >
                          <CancelIcon />
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
          {shifts.length > 20 && (
            <p className={styles.moreInfo}>Showing first 20 shifts. {shifts.length - 20} more available.</p>
          )}
        </div>
      )}

      <ShiftFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSaveComplete={() => fetchShifts()}
        shift={null}
      />

      <ConfirmDialog
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={handleConfirmCancel}
        title="Cancel Shift"
        message="Are you sure you want to cancel this shift?"
        confirmText="Cancel Shift"
        type="danger"
        isLoading={isCancelling}
      />
    </div>
  );
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

function formatStatus(status: string): string {
  const map: Record<string, string> = {
    open: 'Open',
    partially_filled: 'Partial',
    filled: 'Filled',
    cancelled: 'Cancelled',
  };
  return map[status] || status;
}

function getStatusClass(status: string, styles: Record<string, string>): string {
  if (status === 'filled') return styles.filled;
  if (status === 'cancelled') return styles.cancelled;
  if (status === 'open') return styles.open;
  return styles.partial;
}

function CancelIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10" />
      <line x1="15" y1="9" x2="9" y2="15" />
      <line x1="9" y1="9" x2="15" y2="15" />
    </svg>
  );
}
