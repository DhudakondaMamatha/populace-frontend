import { useState, useEffect, useCallback, useMemo } from 'react';
import { useAllocationStore, useToastStore } from '../../stores';
import { AllocationConstraintError } from '../../stores/allocation.store';
import {
  EligibleStaff,
  AllocatedStaff,
} from '../../models/allocation.types';
import styles from './ManualAllocationModal.module.css';

interface ManualAllocationModalProps {
  shiftId: number;
  onClose: () => void;
  onAllocationComplete: () => void;
}

export function ManualAllocationModal({
  shiftId,
  onClose,
  onAllocationComplete,
}: ManualAllocationModalProps) {
  const {
    eligibleStaff: eligibleStaffData,
    isLoadingEligible,
    isLoading,
    fetchEligibleStaff,
    createManualAllocation,
    removeAllocation,
    clearEligibleStaff,
  } = useAllocationStore();
  const { showSuccess, showError } = useToastStore();

  const [selectedStaffId, setSelectedStaffId] = useState<number | null>(null);
  const [showOverrideForm, setShowOverrideForm] = useState(false);
  const [overrideReason, setOverrideReason] = useState('');
  const [pendingStaff, setPendingStaff] = useState<EligibleStaff | null>(null);
  const [removedAllocationIds, setRemovedAllocationIds] = useState<Set<number>>(new Set());
  const [isRemoving, setIsRemoving] = useState(false);

  useEffect(() => {
    fetchEligibleStaff(shiftId);
    return () => clearEligibleStaff();
  }, [shiftId, fetchEligibleStaff, clearEligibleStaff]);

  const handleSelectStaff = useCallback((staff: EligibleStaff) => {
    if (!staff.fullyEligible && staff.softViolations.length > 0) {
      setPendingStaff(staff);
      setShowOverrideForm(true);
    } else {
      setSelectedStaffId(staff.staffId);
      setPendingStaff(null);
      setShowOverrideForm(false);
    }
  }, []);

  const handleConfirmAllocation = useCallback(async () => {
    if (!selectedStaffId && !pendingStaff) return;

    const staffId = pendingStaff?.staffId || selectedStaffId;
    if (!staffId) return;

    const needsOverride = pendingStaff && !pendingStaff.fullyEligible;

    if (needsOverride && !overrideReason.trim()) {
      showError('Override reason is required for staff with constraint violations');
      return;
    }

    try {
      await createManualAllocation(shiftId, {
        staffId,
        overrideViolations: !!needsOverride,
        overrideReason: needsOverride ? overrideReason : undefined,
      });
      showSuccess('Staff allocated successfully');
      onAllocationComplete();
    } catch (err) {
      if (err instanceof AllocationConstraintError) {
        const failure = err.failure;
        const allViolations = [...failure.hardViolations, ...failure.softViolations];
        // Show as override form with the violations from the server
        setPendingStaff({
          staffId,
          staffName: eligibleStaffData?.eligibleStaff.find(s => s.staffId === staffId)?.staffName
            ?? `Staff #${staffId}`,
          score: 0,
          fullyEligible: false,
          softViolations: allViolations,
        });
        setShowOverrideForm(true);
        setSelectedStaffId(null);
      } else {
        showError('Failed to allocate staff');
      }
    }
  }, [
    shiftId,
    selectedStaffId,
    pendingStaff,
    overrideReason,
    createManualAllocation,
    showSuccess,
    showError,
    onAllocationComplete,
  ]);

  // Compute filtered allocated list and dynamic remaining slots
  const activeAllocated = useMemo(() => {
    if (!eligibleStaffData) return [];
    return eligibleStaffData.alreadyAllocated.filter(
      (s) => !removedAllocationIds.has(s.allocationId)
    );
  }, [eligibleStaffData, removedAllocationIds]);

  const dynamicRemainingSlots = useMemo(() => {
    if (!eligibleStaffData) return 0;
    const { staffRequired } = eligibleStaffData.shiftDetails;
    return Math.max(0, staffRequired - activeAllocated.length);
  }, [eligibleStaffData, activeAllocated]);

  const handleRemoveAllocation = useCallback(
    async (allocatedStaff: AllocatedStaff) => {
      if (allocatedStaff.allocationType !== 'manual') {
        showError('Only manual allocations can be removed');
        return;
      }

      setIsRemoving(true);
      try {
        await removeAllocation(shiftId, allocatedStaff.allocationId);
        setRemovedAllocationIds((prev) => new Set([...prev, allocatedStaff.allocationId]));
        showSuccess('Allocation removed successfully');
      } catch {
        showError('Failed to remove allocation');
      } finally {
        setIsRemoving(false);
      }
    },
    [removeAllocation, showSuccess, showError]
  );

  const handleCancelOverride = useCallback(() => {
    setShowOverrideForm(false);
    setPendingStaff(null);
    setOverrideReason('');
  }, []);

  if (isLoadingEligible) {
    return (
      <div className={styles.overlay}>
        <div className={styles.modal}>
          <div className={styles.loading}>Loading eligible staff...</div>
        </div>
      </div>
    );
  }

  if (!eligibleStaffData) {
    return (
      <div className={styles.overlay}>
        <div className={styles.modal}>
          <div className={styles.error}>Failed to load shift data</div>
          <button onClick={onClose} className={styles.closeButton}>
            Close
          </button>
        </div>
      </div>
    );
  }

  const { shiftDetails, eligibleStaff, ineligibleStaff } =
    eligibleStaffData;

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <h2>Manual Allocation</h2>
          <button onClick={onClose} className={styles.closeIcon}>
            &times;
          </button>
        </div>

        <div className={styles.content}>
          {/* Shift Summary */}
          <section className={styles.section}>
            <h3>Shift Details</h3>
            <div className={styles.shiftSummary}>
              <div className={styles.summaryItem}>
                <span className={styles.label}>Site</span>
                <span className={styles.value}>{shiftDetails.siteName}</span>
              </div>
              <div className={styles.summaryItem}>
                <span className={styles.label}>Role</span>
                <span className={styles.value}>{shiftDetails.roleName}</span>
              </div>
              <div className={styles.summaryItem}>
                <span className={styles.label}>Date</span>
                <span className={styles.value}>{shiftDetails.shiftDate}</span>
              </div>
              <div className={styles.summaryItem}>
                <span className={styles.label}>Time</span>
                <span className={styles.value}>
                  {shiftDetails.startTime} - {shiftDetails.endTime}
                </span>
              </div>
              <div className={styles.summaryItem}>
                <span className={styles.label}>Staff Required</span>
                <span className={styles.value}>{shiftDetails.staffRequired}</span>
              </div>
              <div className={styles.summaryItem}>
                <span className={styles.label}>Staff Allocated</span>
                <span className={styles.value}>{shiftDetails.staffAllocated}</span>
              </div>
              <div className={styles.summaryItem}>
                <span className={styles.label}>Remaining Slots</span>
                <span className={styles.value}>{dynamicRemainingSlots}</span>
              </div>
            </div>
          </section>

          {/* Already Allocated Staff */}
          {activeAllocated.length > 0 && (
            <section className={styles.section}>
              <h3>Already Allocated ({activeAllocated.length})</h3>
              <ul className={styles.staffList}>
                {activeAllocated.map((staff) => (
                  <li key={staff.staffId} className={styles.allocatedStaffItem}>
                    <div className={styles.staffInfo}>
                      <span className={styles.staffName}>{staff.staffName}</span>
                      <span
                        className={`${styles.typeBadge} ${
                          staff.allocationType === 'auto'
                            ? styles.typeAuto
                            : styles.typeManual
                        }`}
                      >
                        {staff.allocationType}
                      </span>
                    </div>
                    {staff.allocationType === 'manual' && (
                      <button
                        onClick={() => handleRemoveAllocation(staff)}
                        className={styles.removeButton}
                        disabled={isLoading || isRemoving}
                      >
                        {isRemoving ? 'Removing...' : 'Remove'}
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Override Form */}
          {showOverrideForm && pendingStaff && (
            <section className={styles.section}>
              <h3>Override Required</h3>
              <div className={styles.overrideForm}>
                <p className={styles.overrideWarning}>
                  <strong>{pendingStaff.staffName}</strong> has the following
                  constraint violations:
                </p>
                <ul className={styles.violationList}>
                  {pendingStaff.softViolations.map((violation, idx) => (
                    <li key={idx} className={styles.violationItem}>
                      <span className={styles.violationCode}>{violation.code}</span>
                      <span className={styles.violationMessage}>
                        {violation.message}
                      </span>
                      {violation.actualValue !== null &&
                        violation.limitValue !== null && (
                          <span className={styles.violationValues}>
                            (Actual: {violation.actualValue}, Limit:{' '}
                            {violation.limitValue})
                          </span>
                        )}
                    </li>
                  ))}
                </ul>
                <div className={styles.reasonField}>
                  <label htmlFor="overrideReason">
                    Override Reason <span className={styles.required}>*</span>
                  </label>
                  <textarea
                    id="overrideReason"
                    value={overrideReason}
                    onChange={(e) => setOverrideReason(e.target.value)}
                    placeholder="Enter reason for override..."
                    className={styles.reasonInput}
                    rows={3}
                  />
                </div>
                <div className={styles.overrideActions}>
                  <button
                    onClick={handleCancelOverride}
                    className={styles.cancelButton}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleConfirmAllocation}
                    className={styles.confirmButton}
                    disabled={isLoading || !overrideReason.trim()}
                  >
                    {isLoading ? 'Allocating...' : 'Confirm Override'}
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* Eligible Staff */}
          {!showOverrideForm && dynamicRemainingSlots > 0 && (
            <section className={styles.section}>
              <h3>Eligible Staff ({eligibleStaff.length})</h3>
              {eligibleStaff.length === 0 ? (
                <p className={styles.emptyMessage}>No eligible staff available</p>
              ) : (
                <ul className={styles.staffList}>
                  {eligibleStaff.map((staff) => (
                    <li
                      key={staff.staffId}
                      className={`${styles.staffItem} ${
                        selectedStaffId === staff.staffId ? styles.selected : ''
                      } ${!staff.fullyEligible ? styles.hasWarnings : ''}`}
                      onClick={() => handleSelectStaff(staff)}
                    >
                      <div className={styles.staffInfo}>
                        <span className={styles.staffName}>{staff.staffName}</span>
                        <span className={styles.staffScore}>
                          Score: {staff.score}
                        </span>
                      </div>
                      {!staff.fullyEligible && staff.softViolations.length > 0 && (
                        <div className={styles.warnings}>
                          {staff.softViolations.map((v, idx) => (
                            <span key={idx} className={styles.warningBadge}>
                              {v.code}
                            </span>
                          ))}
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          {/* Ineligible Staff */}
          {ineligibleStaff.length > 0 && (
            <section className={styles.section}>
              <h3>Ineligible Staff ({ineligibleStaff.length})</h3>
              <ul className={styles.staffList}>
                {ineligibleStaff.map((staff) => (
                  <li key={staff.staffId} className={styles.ineligibleItem}>
                    <div className={styles.staffInfo}>
                      <span className={styles.staffName}>{staff.staffName}</span>
                    </div>
                    {staff.hardViolations && staff.hardViolations.length > 0 ? (
                      <ul className={styles.violationList}>
                        {staff.hardViolations.map((v, idx) => (
                          <li key={idx} className={styles.violationItem}>
                            <span className={styles.violationCode}>{v.code}</span>
                            <span className={styles.violationMessage}>{v.message}</span>
                            {v.actualValue !== null && v.limitValue !== null && (
                              <span className={styles.violationValues}>
                                (Actual: {v.actualValue}, Limit: {v.limitValue})
                              </span>
                            )}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <span className={styles.ineligibleReason}>{staff.reason}</span>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        {/* Footer Actions */}
        {!showOverrideForm && (
          <div className={styles.footer}>
            <button onClick={onClose} className={styles.cancelButton}>
              Cancel
            </button>
            {selectedStaffId && dynamicRemainingSlots > 0 && (
              <button
                onClick={handleConfirmAllocation}
                className={styles.confirmButton}
                disabled={isLoading}
              >
                {isLoading ? 'Allocating...' : 'Allocate Selected'}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
