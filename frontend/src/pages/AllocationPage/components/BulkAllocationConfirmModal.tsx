import { useState, useEffect } from 'react';
import { useAllocationStore, useToastStore } from '../../../stores';
import { AllocationResult } from '../../../models/allocation.types';
import styles from './ConfirmModal.module.css';

interface BulkAllocationConfirmModalProps {
  startDate: string;
  endDate: string;
  onClose: () => void;
  onComplete: () => void;
}

export function BulkAllocationConfirmModal({
  startDate,
  endDate,
  onClose,
  onComplete,
}: BulkAllocationConfirmModalProps) {
  const {
    runAllocation,
    precheckAllocation,
    precheck,
    isPrechecking,
    isRunning,
    clearPrecheck,
  } = useAllocationStore();
  const { showSuccess, showError } = useToastStore();
  const [result, setResult] = useState<AllocationResult | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    precheckAllocation(startDate, endDate);
    return () => clearPrecheck();
  }, [startDate, endDate, precheckAllocation, clearPrecheck]);

  const handleRunAllocation = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      const response = await runAllocation({ startDate, endDate });
      setResult(response);
      showSuccess('Bulk allocation completed');
    } catch {
      showError('Bulk allocation failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDone = () => {
    onComplete();
    onClose();
  };

  const renderContent = () => {
    if (result) {
      return (
        <div className={styles.resultSection}>
          <p className={styles.successMessage}>Allocation has completed.</p>
          <ul className={styles.resultList}>
            <li>
              <span className={styles.resultLabel}>Total shifts:</span>
              <span className={styles.resultValue}>{result.totalShifts}</span>
            </li>
            <li>
              <span className={styles.resultLabel}>Shifts filled:</span>
              <span className={styles.resultValue}>{result.shiftsFilled}</span>
            </li>
            <li>
              <span className={styles.resultLabel}>Partially filled:</span>
              <span className={styles.resultValue}>{result.shiftsPartial}</span>
            </li>
            <li>
              <span className={styles.resultLabel}>Unfilled:</span>
              <span className={styles.resultValue}>{result.shiftsUnfilled}</span>
            </li>
            <li>
              <span className={styles.resultLabel}>Total allocations:</span>
              <span className={styles.resultValue}>{result.totalAllocations}</span>
            </li>
            <li>
              <span className={styles.resultLabel}>Coverage:</span>
              <span className={styles.resultValue}>
                {result.totalShifts > 0
                  ? `${Math.round((result.shiftsFilled / result.totalShifts) * 100)}%`
                  : '--'}
              </span>
            </li>
          </ul>
        </div>
      );
    }

    if (isPrechecking) {
      return (
        <div className={styles.resultSection}>
          <p className={styles.infoText}>Checking allocation status...</p>
        </div>
      );
    }

    if (precheck?.hasFilledShifts) {
      return (
        <>
          <div className={styles.warningIcon}>⚠️</div>
          <p className={styles.warningText}>
            {precheck.filledShifts} shift{precheck.filledShifts !== 1 ? 's are' : ' is'} already filled
          </p>
          <p className={styles.infoText}>
            {precheck.warningMessage}
          </p>
          <div className={styles.dateRange}>
            <span className={styles.dateLabel}>Date Range:</span>
            <span className={styles.dateValue}>{startDate} to {endDate}</span>
          </div>
          <ul className={styles.resultList}>
            <li>
              <span className={styles.resultLabel}>Total shifts:</span>
              <span className={styles.resultValue}>{precheck.totalShifts}</span>
            </li>
            <li>
              <span className={styles.resultLabel}>Open shifts:</span>
              <span className={styles.resultValue}>{precheck.openShifts}</span>
            </li>
            <li>
              <span className={styles.resultLabel}>Partially filled:</span>
              <span className={styles.resultValue}>{precheck.partialShifts}</span>
            </li>
            <li>
              <span className={styles.resultLabel}>Filled shifts:</span>
              <span className={styles.resultValue}>{precheck.filledShifts}</span>
            </li>
            <li>
              <span className={styles.resultLabel}>Auto-allocations to clear:</span>
              <span className={styles.resultValue}>{precheck.autoAllocationsToRemove}</span>
            </li>
            <li>
              <span className={styles.resultLabel}>Manual allocations preserved:</span>
              <span className={styles.resultValue}>{precheck.manualAllocationsPreserved}</span>
            </li>
          </ul>
          <p className={styles.preserveNote}>
            <strong>MANUAL</strong> allocations will be preserved and never removed.
          </p>
          <p className={styles.confirmText}>
            Do you want to clear auto-allocations and re-allocate all shifts?
          </p>
        </>
      );
    }

    // No filled shifts - normal flow
    const shiftsToAllocate = (precheck?.openShifts || 0) + (precheck?.partialShifts || 0);

    return (
      <>
        <p className={styles.infoText}>
          This will automatically allocate staff for all open shifts in the selected date range.
        </p>
        <div className={styles.dateRange}>
          <span className={styles.dateLabel}>Date Range:</span>
          <span className={styles.dateValue}>{startDate} to {endDate}</span>
        </div>
        {precheck && (
          <ul className={styles.resultList}>
            <li>
              <span className={styles.resultLabel}>Open shifts:</span>
              <span className={styles.resultValue}>{precheck.openShifts}</span>
            </li>
            <li>
              <span className={styles.resultLabel}>Partially filled:</span>
              <span className={styles.resultValue}>{precheck.partialShifts}</span>
            </li>
            <li>
              <span className={styles.resultLabel}>Total to allocate:</span>
              <span className={styles.resultValue}>{shiftsToAllocate}</span>
            </li>
          </ul>
        )}
        <p className={styles.preserveNote}>
          <strong>MANUAL</strong> allocations will be preserved and never removed.
        </p>
        <p className={styles.confirmText}>Do you want to continue?</p>
      </>
    );
  };

  const renderFooter = () => {
    if (result) {
      return (
        <button onClick={handleDone} className={styles.primaryButton}>
          Done
        </button>
      );
    }

    if (isPrechecking) {
      return (
        <button onClick={onClose} className={styles.secondaryButton}>
          Cancel
        </button>
      );
    }

    return (
      <>
        <button onClick={onClose} className={styles.secondaryButton}>
          Cancel
        </button>
        <button
          onClick={handleRunAllocation}
          className={styles.primaryButton}
          disabled={isRunning || isSubmitting || !precheck}
        >
          {isRunning || isSubmitting ? 'Allocating...' : 'Run Allocation'}
        </button>
      </>
    );
  };

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <h2>
            {result
              ? 'Allocation Complete'
              : precheck?.hasFilledShifts
                ? 'Shifts Already Allocated'
                : 'Confirm Bulk Allocation'}
          </h2>
          <button onClick={onClose} className={styles.closeIcon}>
            &times;
          </button>
        </div>

        <div className={styles.content}>
          {renderContent()}
        </div>

        <div className={styles.footer}>
          {renderFooter()}
        </div>
      </div>
    </div>
  );
}
