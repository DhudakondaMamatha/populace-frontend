import { useState, useCallback } from 'react';
import {
  useShiftsStore,
  useAllocationStore,
  useSitesStore,
  useRolesStore,
  useToastStore,
} from '../../../stores';
import { ScheduleRole } from '../../../models/schedule.types';
import {
  EligibleStaff,
  IneligibleStaff,
  EligibleStaffResponse,
} from '../../../models/allocation.types';
import { AllocationConstraintError } from '../../../stores/allocation.store';
import { Shift } from '../../../models/shift.types';
import { apiClient } from '../../../api/client';
import { ENDPOINTS } from '../../../api/endpoints';
import axios from 'axios';
import styles from './ScheduleAllocationModal.module.css';

/**
 * Returns an array of date strings (YYYY-MM-DD) for every day from start to end inclusive.
 */
function getDatesBetween(start: string, end: string): string[] {
  const dates: string[] = [];
  const current = new Date(start + 'T00:00:00');
  const last = new Date(end + 'T00:00:00');
  while (current <= last) {
    dates.push(current.toISOString().slice(0, 10));
    current.setDate(current.getDate() + 1);
  }
  return dates;
}

interface ScheduleAllocationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAllocationComplete: () => void;
  staffId: number;
  staffName: string;
  staffRoles: ScheduleRole[];
  startDate: string;
  endDate: string;
  startTime?: string;
  endTime?: string;
  prefilledSiteId?: number;
  prefilledRoleId?: number;
  existingAllocations?: { id: number; shiftId: number; siteId: number; siteName: string; roleId: number; roleName: string; startTime: string; endTime: string }[];
}

type Step = 'shift-setup' | 'eligibility-result';

interface StaffResult {
  type: 'eligible' | 'soft-violations' | 'hard-violations' | 'already-allocated';
  eligibleData?: EligibleStaff;
  ineligibleData?: IneligibleStaff;
}

export function ScheduleAllocationModal({
  isOpen,
  onClose,
  onAllocationComplete,
  staffId,
  staffName,
  staffRoles,
  startDate,
  endDate,
  startTime: initialStartTime,
  endTime: initialEndTime,
  prefilledSiteId,
  prefilledRoleId,
  existingAllocations,
}: ScheduleAllocationModalProps) {
  const { sites } = useSitesStore();
  const { roles } = useRolesStore();
  const { createBulkShifts } = useShiftsStore();
  const { fetchEligibleStaff, createManualAllocation, removeAllocation } = useAllocationStore();
  const { showSuccess, showError } = useToastStore();

  const isEditMode = (existingAllocations?.length ?? 0) > 0;

  // Derive default role: prefer prefilledRoleId, else staff's single role
  const defaultRoleId = prefilledRoleId ?? (staffRoles.length === 1 ? staffRoles[0].id : undefined);

  // Step 1 form state
  const [step, setStep] = useState<Step>('shift-setup');
  const [siteId, setSiteId] = useState<string>(prefilledSiteId?.toString() ?? '');
  const [roleId, setRoleId] = useState<string>(defaultRoleId?.toString() ?? '');
  const [startTime, setStartTime] = useState(initialStartTime ?? '');
  const [endTime, setEndTime] = useState(initialEndTime ?? '');
  const [isCreatingShift, setIsCreatingShift] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Step 2 state — track all shift IDs for multi-day allocation
  const [allShiftIds, setAllShiftIds] = useState<number[]>([]);
  const [staffResult, setStaffResult] = useState<StaffResult | null>(null);
  const [overrideReason, setOverrideReason] = useState('');
  const [isAllocating, setIsAllocating] = useState(false);

  // Summary info for step 2
  const [shiftSummary, setShiftSummary] = useState<{
    siteName: string;
    roleName: string;
    startDate: string;
    endDate: string;
    startTime: string;
    endTime: string;
  } | null>(null);

  const findExistingShiftId = useCallback(
    async (
      date: string,
      sId: number,
      rId: number,
      sTime: string,
      eTime: string
    ): Promise<number | null> => {
      try {
        const response = await apiClient.get<Shift[]>(ENDPOINTS.SHIFTS.BASE, {
          params: {
            startDate: date,
            endDate: date,
            siteIds: sId,
            roleIds: rId,
          },
        });
        const shifts = response.data;
        // Normalize to HH:mm — backend returns "10:00:00", input produces "10:00"
        const normalizeTime = (t: string) => t.substring(0, 5);
        const match = shifts.find(
          (s) =>
            s.siteId === sId &&
            s.roleId === rId &&
            s.shiftDate === date &&
            normalizeTime(s.startTime) === normalizeTime(sTime) &&
            normalizeTime(s.endTime) === normalizeTime(eTime)
        );
        return match?.id ?? null;
      } catch {
        return null;
      }
    },
    []
  );

  const findStaffInEligibilityResult = useCallback(
    (response: EligibleStaffResponse, targetStaffId: number): StaffResult => {
      // Check already allocated
      const allocated = response.alreadyAllocated.find((s) => s.staffId === targetStaffId);
      if (allocated) {
        return { type: 'already-allocated' };
      }

      // Check eligible
      const eligible = response.eligibleStaff.find((s) => s.staffId === targetStaffId);
      if (eligible) {
        if (eligible.fullyEligible) {
          return { type: 'eligible', eligibleData: eligible };
        }
        return { type: 'soft-violations', eligibleData: eligible };
      }

      // Check ineligible (hard violations)
      const ineligible = response.ineligibleStaff.find((s) => s.staffId === targetStaffId);
      if (ineligible) {
        return { type: 'hard-violations', ineligibleData: ineligible };
      }

      // Staff not found in any list — treat as hard violation
      return {
        type: 'hard-violations',
        ineligibleData: {
          staffId: targetStaffId,
          staffName: staffName,
          reason: 'Staff member was not found in eligibility evaluation',
        },
      };
    },
    [staffName]
  );

  const handleCreateShiftAndCheckEligibility = useCallback(async () => {
    if (!siteId || !roleId) {
      setErrorMsg('Please select site and role');
      return;
    }
    if (!startTime || !endTime) {
      setErrorMsg('Please enter start and end time');
      return;
    }

    setIsCreatingShift(true);
    setErrorMsg(null);

    const numSiteId = parseInt(siteId);
    const numRoleId = parseInt(roleId);

    try {
      // In edit mode, remove old allocations before creating new ones
      if (isEditMode && existingAllocations) {
        for (const alloc of existingAllocations) {
          await removeAllocation(alloc.shiftId, alloc.id);
        }
      }

      // Try to create shifts via bulk endpoint (handles single-day and multi-day)
      let resolvedShiftIds: number[] = [];

      try {
        const result = await createBulkShifts({
          siteId: numSiteId,
          roleId: numRoleId,
          startDate,
          endDate,
          startTime,
          endTime,
        });

        // Collect all created shift IDs
        resolvedShiftIds = result.shifts.map((s) => s.id);

        // If some days were skipped (shifts already existed), find them
        if (result.skippedDates.length > 0) {
          for (const skippedDate of result.skippedDates) {
            const existingId = await findExistingShiftId(
              skippedDate,
              numSiteId,
              numRoleId,
              startTime,
              endTime
            );
            if (existingId) {
              resolvedShiftIds.push(existingId);
            }
          }
        }
      } catch (err: unknown) {
        // Extract backend validation message (e.g., operating hours violation)
        const backendMessage =
          axios.isAxiosError(err) && err.response?.data?.message
            ? err.response.data.message
            : null;

        // If shift already exists (409 conflict), try to find existing shifts for the range
        if (axios.isAxiosError(err) && err.response?.status === 409) {
          const dates = getDatesBetween(startDate, endDate);
          for (const date of dates) {
            const existingId = await findExistingShiftId(
              date,
              numSiteId,
              numRoleId,
              startTime,
              endTime
            );
            if (existingId) {
              resolvedShiftIds.push(existingId);
            }
          }
        }

        // If we still don't have any shifts, show the real error and stop
        if (resolvedShiftIds.length === 0 && backendMessage) {
          setErrorMsg(backendMessage);
          setIsCreatingShift(false);
          return;
        }
      }

      if (resolvedShiftIds.length === 0) {
        setErrorMsg('Failed to create or find the shift');
        setIsCreatingShift(false);
        return;
      }

      // Use the first shift for eligibility check (representative)
      const primaryShiftId = resolvedShiftIds[0];
      setAllShiftIds(resolvedShiftIds);

      // Set summary info
      const siteName = sites.find((s) => s.id === numSiteId)?.name ?? '';
      const roleName = roles.find((r) => r.id === numRoleId)?.name ?? '';
      setShiftSummary({
        siteName,
        roleName,
        startDate,
        endDate,
        startTime,
        endTime,
      });

      // Fetch eligibility (use first shift as representative for the date range)
      const eligibilityResponse = await fetchEligibleStaff(primaryShiftId);
      const result = findStaffInEligibilityResult(eligibilityResponse, staffId);
      setStaffResult(result);
      setStep('eligibility-result');
    } catch (err: unknown) {
      const message =
        axios.isAxiosError(err) && err.response?.data?.message
          ? err.response.data.message
          : 'Failed to check eligibility';
      setErrorMsg(message);
    } finally {
      setIsCreatingShift(false);
    }
  }, [
    siteId,
    roleId,
    startDate,
    endDate,
    startTime,
    endTime,
    sites,
    roles,
    staffId,
    createBulkShifts,
    fetchEligibleStaff,
    findExistingShiftId,
    findStaffInEligibilityResult,
    isEditMode,
    existingAllocations,
    removeAllocation,
  ]);

  const handleAllocateStaff = useCallback(async () => {
    if (allShiftIds.length === 0) return;

    setIsAllocating(true);
    try {
      for (const id of allShiftIds) {
        await createManualAllocation(id, {
          staffId,
          overrideViolations: false,
        });
      }
      const shiftCount = allShiftIds.length;
      showSuccess(
        shiftCount > 1
          ? `${staffName} allocated to ${shiftCount} shifts successfully`
          : `${staffName} allocated successfully`
      );
      onAllocationComplete();
      onClose();
    } catch (err) {
      if (err instanceof AllocationConstraintError) {
        // Server returned constraint violations — show them in the UI
        const failure = err.failure;
        if (failure.hardViolations.length > 0) {
          setStaffResult({
            type: 'hard-violations',
            ineligibleData: {
              staffId,
              staffName,
              reason: failure.hardViolations[0].message,
              hardViolations: failure.hardViolations,
            },
          });
        } else {
          setStaffResult({
            type: 'soft-violations',
            eligibleData: {
              staffId,
              staffName,
              score: 50,
              fullyEligible: false,
              softViolations: failure.softViolations,
            },
          });
        }
      } else {
        showError('Failed to allocate staff');
      }
    } finally {
      setIsAllocating(false);
    }
  }, [allShiftIds, staffId, staffName, createManualAllocation, showSuccess, showError, onAllocationComplete, onClose]);

  const handleAllocateWithOverride = useCallback(async () => {
    if (allShiftIds.length === 0) return;
    if (!overrideReason.trim()) {
      showError('Override reason is required');
      return;
    }

    setIsAllocating(true);
    try {
      for (const id of allShiftIds) {
        await createManualAllocation(id, {
          staffId,
          overrideViolations: true,
          overrideReason: overrideReason.trim(),
        });
      }
      const shiftCount = allShiftIds.length;
      showSuccess(
        shiftCount > 1
          ? `${staffName} allocated to ${shiftCount} shifts with override`
          : `${staffName} allocated with override`
      );
      onAllocationComplete();
      onClose();
    } catch {
      showError('Failed to allocate staff');
    } finally {
      setIsAllocating(false);
    }
  }, [allShiftIds, staffId, staffName, overrideReason, createManualAllocation, showSuccess, showError, onAllocationComplete, onClose]);

  if (!isOpen) return null;

  function renderStepIndicator() {
    return (
      <div className={styles.stepIndicator}>
        <div className={`${styles.step} ${step === 'shift-setup' ? styles.active : ''}`}>
          <span className={styles.stepNumber}>1</span>
          <span>Shift Setup</span>
        </div>
        <div className={styles.stepDivider} />
        <div className={`${styles.step} ${step === 'eligibility-result' ? styles.active : ''}`}>
          <span className={styles.stepNumber}>2</span>
          <span>Eligibility</span>
        </div>
      </div>
    );
  }

  function renderShiftSetup() {
    return (
      <>
        <div className={styles.formGrid}>
          <div className={styles.formField}>
            <label>Site</label>
            <select value={siteId} onChange={(e) => setSiteId(e.target.value)}>
              <option value="">Select site...</option>
              {sites.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.formField}>
            <label>Role</label>
            <select value={roleId} onChange={(e) => setRoleId(e.target.value)}>
              <option value="">Select role...</option>
              {roles.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.formField}>
            <label>{startDate === endDate ? 'Date' : 'Start Date'}</label>
            <input type="date" value={startDate} disabled />
          </div>
          {startDate !== endDate && (
            <div className={styles.formField}>
              <label>End Date</label>
              <input type="date" value={endDate} disabled />
            </div>
          )}

          <div className={styles.formField}>
            <label>Staff</label>
            <input type="text" value={staffName} disabled />
          </div>

          <div className={styles.formField}>
            <label>Start Time</label>
            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
            />
          </div>

          <div className={styles.formField}>
            <label>End Time</label>
            <input
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
            />
          </div>
        </div>

        {errorMsg && <div className={styles.errorMessage}>{errorMsg}</div>}

        <div className={styles.footer}>
          <button onClick={onClose} className={styles.cancelButton}>
            Cancel
          </button>
          <button
            onClick={handleCreateShiftAndCheckEligibility}
            className={styles.primaryButton}
            disabled={isCreatingShift || !siteId || !roleId}
          >
            {isCreatingShift ? 'Checking...' : isEditMode ? 'Update Shift & Check Eligibility' : 'Create Shift & Check Eligibility'}
          </button>
        </div>
      </>
    );
  }

  function renderEligibilityResult() {
    if (!staffResult || !shiftSummary) {
      return <div className={styles.loading}>Loading...</div>;
    }

    const cardClass =
      staffResult.type === 'eligible'
        ? styles.eligible
        : staffResult.type === 'soft-violations'
        ? styles.softViolation
        : staffResult.type === 'hard-violations'
        ? styles.hardViolation
        : styles.alreadyAllocated;

    return (
      <>
        <div className={styles.shiftSummary}>
          <div className={styles.summaryItem}>
            <span className={styles.label}>Site</span>
            <span className={styles.value}>{shiftSummary.siteName}</span>
          </div>
          <div className={styles.summaryItem}>
            <span className={styles.label}>Role</span>
            <span className={styles.value}>{shiftSummary.roleName}</span>
          </div>
          <div className={styles.summaryItem}>
            <span className={styles.label}>Date</span>
            <span className={styles.value}>
              {shiftSummary.startDate === shiftSummary.endDate
                ? shiftSummary.startDate
                : `${shiftSummary.startDate} to ${shiftSummary.endDate}`}
            </span>
          </div>
          <div className={styles.summaryItem}>
            <span className={styles.label}>Time</span>
            <span className={styles.value}>
              {shiftSummary.startTime} - {shiftSummary.endTime}
            </span>
          </div>
          {allShiftIds.length > 1 && (
            <div className={styles.summaryItem}>
              <span className={styles.label}>Shifts</span>
              <span className={styles.value}>{allShiftIds.length} days</span>
            </div>
          )}
        </div>

        <div className={`${styles.resultCard} ${cardClass}`}>
          {staffResult.type === 'eligible' && (
            <>
              <div className={styles.resultStatus}>
                {staffName} is eligible
              </div>
            </>
          )}

          {staffResult.type === 'soft-violations' && staffResult.eligibleData && (
            <>
              <div className={styles.resultStatus}>
                {staffName} has constraint warnings
              </div>
              <ul className={styles.violationList}>
                {staffResult.eligibleData.softViolations.map((v, idx) => (
                  <li key={idx} className={styles.violationItem}>
                    <span className={styles.violationCode}>{v.code}</span>
                    <span className={styles.violationMessage}>{v.message}</span>
                  </li>
                ))}
              </ul>
              <div className={styles.reasonField}>
                <label>
                  Override Reason <span className={styles.required}>*</span>
                </label>
                <textarea
                  value={overrideReason}
                  onChange={(e) => setOverrideReason(e.target.value)}
                  placeholder="Enter reason for override..."
                  className={styles.reasonInput}
                  rows={3}
                />
              </div>
            </>
          )}

          {staffResult.type === 'hard-violations' && staffResult.ineligibleData && (
            <>
              <div className={styles.resultStatus}>
                {staffName} is ineligible
              </div>
              {staffResult.ineligibleData.hardViolations && staffResult.ineligibleData.hardViolations.length > 0 ? (
                <ul className={styles.violationList}>
                  {staffResult.ineligibleData.hardViolations.map((v, idx) => (
                    <li key={idx} className={styles.violationItem}>
                      <span className={styles.violationCode}>{v.code}</span>
                      <span className={styles.violationMessage}>{v.message}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p>{staffResult.ineligibleData.reason}</p>
              )}
              <div className={styles.reasonField}>
                <label>
                  Override Reason <span className={styles.required}>*</span>
                </label>
                <textarea
                  value={overrideReason}
                  onChange={(e) => setOverrideReason(e.target.value)}
                  placeholder="Enter reason for force override..."
                  className={styles.reasonInput}
                  rows={3}
                />
              </div>
            </>
          )}

          {staffResult.type === 'already-allocated' && (
            <div className={styles.resultStatus}>
              {staffName} is already allocated to this shift
            </div>
          )}
        </div>

        {errorMsg && <div className={styles.errorMessage}>{errorMsg}</div>}

        <div className={styles.footer}>
          <button onClick={onClose} className={styles.cancelButton}>
            Cancel
          </button>

          {staffResult.type === 'eligible' && (
            <button
              onClick={handleAllocateStaff}
              className={styles.primaryButton}
              disabled={isAllocating}
            >
              {isAllocating ? 'Allocating...' : 'Allocate'}
            </button>
          )}

          {staffResult.type === 'soft-violations' && (
            <button
              onClick={handleAllocateWithOverride}
              className={styles.warningButton}
              disabled={isAllocating || !overrideReason.trim()}
            >
              {isAllocating ? 'Allocating...' : 'Override & Allocate'}
            </button>
          )}

          {staffResult.type === 'hard-violations' && (
            <button
              onClick={handleAllocateWithOverride}
              className={styles.dangerButton}
              disabled={isAllocating || !overrideReason.trim()}
            >
              {isAllocating ? 'Allocating...' : 'Force Allocate'}
            </button>
          )}
        </div>
      </>
    );
  }

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <h2>{isEditMode ? 'Update Allocation' : 'Allocate Staff to Shift'}</h2>
          <button onClick={onClose} className={styles.closeIcon}>
            &times;
          </button>
        </div>

        <div className={styles.content}>
          {renderStepIndicator()}
          {step === 'shift-setup' && renderShiftSetup()}
          {step === 'eligibility-result' && renderEligibilityResult()}
        </div>
      </div>
    </div>
  );
}
