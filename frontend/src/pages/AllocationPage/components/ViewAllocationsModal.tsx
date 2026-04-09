import { useEffect, useCallback } from 'react';
import { useAllocationStore, useToastStore } from '../../../stores';
import styles from './ViewAllocationsModal.module.css';

interface ViewAllocationsModalProps {
  shiftId: number;
  onClose: () => void;
  onAllocationRemoved: () => void;
}

export function ViewAllocationsModal({
  shiftId,
  onClose,
  onAllocationRemoved,
}: ViewAllocationsModalProps) {
  const {
    shiftAllocations,
    isLoading,
    fetchShiftAllocations,
    removeAllocation,
    clearShiftAllocations,
  } = useAllocationStore();
  const { showSuccess, showError } = useToastStore();

  useEffect(() => {
    fetchShiftAllocations(shiftId);
    return () => clearShiftAllocations();
  }, [shiftId, fetchShiftAllocations, clearShiftAllocations]);

  const handleRemove = useCallback(
    async (allocationId: number, allocationType: string) => {
      if (allocationType !== 'manual') {
        showError('Only manual allocations can be removed from this view');
        return;
      }

      try {
        await removeAllocation(shiftId, allocationId);
        showSuccess('Allocation removed');
        await fetchShiftAllocations(shiftId);
        onAllocationRemoved();
      } catch {
        showError('Failed to remove allocation');
      }
    },
    [removeAllocation, fetchShiftAllocations, shiftId, showSuccess, showError, onAllocationRemoved]
  );

  if (isLoading || !shiftAllocations) {
    return (
      <div className={styles.overlay} onClick={onClose}>
        <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
          <div className={styles.loading}>Loading allocations...</div>
        </div>
      </div>
    );
  }

  const { siteName, roleName, staffRequired, staffAllocated, allocations } = shiftAllocations;

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <h2>Shift Allocations</h2>
          <button onClick={onClose} className={styles.closeIcon}>
            &times;
          </button>
        </div>

        <div className={styles.content}>
          <div className={styles.shiftInfo}>
            <div className={styles.infoItem}>
              <span className={styles.label}>Site</span>
              <span className={styles.value}>{siteName}</span>
            </div>
            <div className={styles.infoItem}>
              <span className={styles.label}>Role</span>
              <span className={styles.value}>{roleName}</span>
            </div>
            <div className={styles.infoItem}>
              <span className={styles.label}>Staff</span>
              <span className={styles.value}>{staffAllocated} / {staffRequired}</span>
            </div>
          </div>

          {allocations.length === 0 ? (
            <div className={styles.emptyState}>No allocations for this shift</div>
          ) : (
            <ul className={styles.allocationList}>
              {allocations.map((allocation) => (
                <li key={allocation.allocationId} className={styles.allocationItem}>
                  <div className={styles.staffInfo}>
                    <span className={styles.staffName}>{allocation.staffName}</span>
                    <span
                      className={`${styles.typeBadge} ${
                        allocation.allocationType === 'auto'
                          ? styles.typeAuto
                          : styles.typeManual
                      }`}
                    >
                      {allocation.allocationType}
                    </span>
                    <span className={styles.statusBadge}>{allocation.status}</span>
                  </div>
                  {allocation.allocationType === 'manual' && (
                    <button
                      onClick={() => handleRemove(allocation.allocationId, allocation.allocationType)}
                      className={styles.removeButton}
                      disabled={isLoading}
                    >
                      Remove
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className={styles.footer}>
          <button onClick={onClose} className={styles.closeButton}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
