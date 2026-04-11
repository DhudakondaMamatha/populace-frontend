import { useState } from 'react';
import { useAllocationStore, useToastStore } from '../../../stores';
import styles from './ConfirmModal.module.css';

interface ReallocateConfirmModalProps {
  shiftId: number;
  onClose: () => void;
  onComplete: () => void;
}

export function ReallocateConfirmModal({
  shiftId,
  onClose,
  onComplete,
}: ReallocateConfirmModalProps) {
  const { reallocateShift, isReallocating } = useAllocationStore();
  const { showSuccess, showError } = useToastStore();
  const [result, setResult] = useState<{
    removedAutoAllocations: number;
    manualAllocationsPreserved: number;
    newAutoAllocations: number;
  } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleConfirm = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      const response = await reallocateShift(shiftId);
      setResult({
        removedAutoAllocations: response.removedAutoAllocations,
        manualAllocationsPreserved: response.manualAllocationsPreserved,
        newAutoAllocations: response.newAutoAllocations,
      });
      showSuccess('Shift reallocated successfully');
    } catch {
      showError('Failed to reallocate shift');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDone = () => {
    onComplete();
    onClose();
  };

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <h2>{result ? 'Reallocation Complete' : 'Confirm Reallocation'}</h2>
          <button onClick={onClose} className={styles.closeIcon}>
            &times;
          </button>
        </div>

        <div className={styles.content}>
          {result ? (
            <div className={styles.resultSection}>
              <p className={styles.successMessage}>Shift has been reallocated.</p>
              <ul className={styles.resultList}>
                <li>
                  <span className={styles.resultLabel}>AUTO allocations removed:</span>
                  <span className={styles.resultValue}>{result.removedAutoAllocations}</span>
                </li>
                <li>
                  <span className={styles.resultLabel}>MANUAL allocations preserved:</span>
                  <span className={styles.resultValue}>{result.manualAllocationsPreserved}</span>
                </li>
                <li>
                  <span className={styles.resultLabel}>New AUTO allocations:</span>
                  <span className={styles.resultValue}>{result.newAutoAllocations}</span>
                </li>
              </ul>
            </div>
          ) : (
            <>
              <div className={styles.warningIcon}>⚠️</div>
              <p className={styles.warningText}>
                This will remove all <strong>AUTO</strong> allocations for this shift.
              </p>
              <p className={styles.infoText}>
                <strong>MANUAL</strong> allocations will be preserved.
              </p>
              <p className={styles.confirmText}>Do you want to continue?</p>
            </>
          )}
        </div>

        <div className={styles.footer}>
          {result ? (
            <button onClick={handleDone} className={styles.primaryButton}>
              Done
            </button>
          ) : (
            <>
              <button onClick={onClose} className={styles.secondaryButton}>
                Cancel
              </button>
              <button
                onClick={handleConfirm}
                className={styles.warningButton}
                disabled={isReallocating || isSubmitting}
              >
                {isReallocating || isSubmitting ? 'Reallocating...' : 'Reallocate'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
