import { useState, useEffect } from 'react';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { useSitesStore, useRolesStore, useShiftsStore, useToastStore } from '../../stores';
import { Shift } from '../../models/shift.types';
import styles from './ShiftFormModal.module.css';

interface PrefilledDateTimeRange {
  startDateTime: string;
  endDateTime: string;
}

interface ShiftFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveComplete: () => void;
  shift?: Shift | null;
  prefilledDateTimeRange?: PrefilledDateTimeRange | null;
  prefilledSiteId?: number;
  prefilledRoleId?: number;
}

function extractDateFromDateTime(dateTimeString: string): string {
  const dateTimeParts = dateTimeString.split('T');
  if (dateTimeParts.length < 2) {
    return '';
  }
  return dateTimeParts[0];
}

function extractTimeFromDateTime(dateTimeString: string): string {
  const dateTimeParts = dateTimeString.split('T');
  if (dateTimeParts.length < 2) {
    return '';
  }
  const timeWithSeconds = dateTimeParts[1];
  const timeParts = timeWithSeconds.split(':');
  if (timeParts.length < 2) {
    return '';
  }
  return `${timeParts[0]}:${timeParts[1]}`;
}

export function ShiftFormModal({
  isOpen,
  onClose,
  onSaveComplete,
  shift,
  prefilledDateTimeRange,
  prefilledSiteId,
  prefilledRoleId,
}: ShiftFormModalProps) {
  const { sites, fetchSites } = useSitesStore();
  const { roles, fetchRoles } = useRolesStore();
  const { createBulkShifts, updateShift } = useShiftsStore();
  const { showSuccess, showError } = useToastStore();

  const [siteId, setSiteId] = useState<number | ''>('');
  const [roleId, setRoleId] = useState<number | ''>('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [breakDuration, setBreakDuration] = useState('30');
  const [staffRequired, setStaffRequired] = useState('1');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isEditMode = !!shift;
  const title = isEditMode ? 'Edit Shift' : 'Add Shifts';

  useEffect(() => {
    if (isOpen) {
      fetchSites();
      fetchRoles();
    }
  }, [isOpen, fetchSites, fetchRoles]);

  useEffect(() => {
    if (shift) {
      setSiteId(shift.siteId);
      setRoleId(shift.roleId);
      setStartDate(shift.shiftDate);
      setEndDate(shift.shiftDate);
      setStartTime(shift.startTime);
      setEndTime(shift.endTime);
      setBreakDuration(shift.breakDurationMinutes.toString());
      setStaffRequired(shift.staffRequired.toString());
      setNotes(shift.notes ? shift.notes : '');
    } else if (prefilledDateTimeRange) {
      const extractedStartDate = extractDateFromDateTime(
        prefilledDateTimeRange.startDateTime
      );
      const extractedEndDate = extractDateFromDateTime(
        prefilledDateTimeRange.endDateTime
      );
      const extractedStartTime = extractTimeFromDateTime(
        prefilledDateTimeRange.startDateTime
      );
      const extractedEndTime = extractTimeFromDateTime(
        prefilledDateTimeRange.endDateTime
      );

      setSiteId(prefilledSiteId ?? '');
      setRoleId(prefilledRoleId ?? '');
      setStartDate(extractedStartDate);
      setEndDate(extractedEndDate);
      setStartTime(extractedStartTime);
      setEndTime(extractedEndTime);
      setBreakDuration('30');
      setStaffRequired('1');
      setNotes('');
    } else {
      setSiteId('');
      setRoleId('');
      setStartDate('');
      setEndDate('');
      setStartTime('');
      setEndTime('');
      setBreakDuration('30');
      setStaffRequired('1');
      setNotes('');
    }
    setError('');
  }, [shift, prefilledDateTimeRange, prefilledSiteId, prefilledRoleId, isOpen]);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError('');

    if (!siteId) {
      setError('Please select a site');
      return;
    }
    if (!roleId) {
      setError('Please select a role');
      return;
    }
    if (!startDate) {
      setError('Please select a start date');
      return;
    }
    if (!isEditMode && !endDate) {
      setError('Please select an end date');
      return;
    }
    if (!startTime) {
      setError('Please enter a start time');
      return;
    }
    if (!endTime) {
      setError('Please enter an end time');
      return;
    }
    if (startTime && endTime && startTime === endTime) {
      setError('Start time and end time cannot be the same');
      return;
    }
    if (!isEditMode && endDate < startDate) {
      setError('End date must be on or after start date');
      return;
    }

    setIsSubmitting(true);

    try {
      if (isEditMode && shift) {
        await updateShift(shift.id, {
          siteId: siteId as number,
          roleId: roleId as number,
          shiftDate: startDate,
          startTime,
          endTime,
          breakDurationMinutes: parseInt(breakDuration),
          staffRequired: parseInt(staffRequired),
          notes: notes.trim() ? notes.trim() : undefined,
        });
        showSuccess('Shift updated');
      } else {
        const result = await createBulkShifts({
          siteId: siteId as number,
          roleId: roleId as number,
          startDate,
          endDate,
          startTime,
          endTime,
          breakDurationMinutes: parseInt(breakDuration),
          staffRequired: parseInt(staffRequired),
          notes: notes.trim() ? notes.trim() : undefined,
        });

        if (result.shiftsSkipped > 0) {
          showSuccess(
            `Created ${result.shiftsCreated} shifts. Skipped ${result.shiftsSkipped} (duplicates).`
          );
        } else {
          showSuccess(`Created ${result.shiftsCreated} shifts`);
        }
      }
      onSaveComplete();
      onClose();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to save shift';
      setError(message);
      showError(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  const activeSites = sites.filter((site) => site.active);
  const activeRoles = roles.filter((role) => role.active);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="md" closeOnOverlayClick={false}>
      <form onSubmit={handleSubmit} className={styles.form}>
        {error && <div className={styles.error}>{error}</div>}

        <div className={styles.row}>
          <div className={styles.field}>
            <label htmlFor="site" className={styles.label}>
              Site <span className={styles.required}>*</span>
            </label>
            <select
              id="site"
              value={siteId}
              onChange={(event) =>
                setSiteId(event.target.value ? parseInt(event.target.value) : '')
              }
              className={styles.select}
            >
              <option value="">Select a site</option>
              {activeSites.map((site) => (
                <option key={site.id} value={site.id}>
                  {site.name}
                </option>
              ))}
            </select>
          </div>
          <div className={styles.field}>
            <label htmlFor="role" className={styles.label}>
              Role <span className={styles.required}>*</span>
            </label>
            <select
              id="role"
              value={roleId}
              onChange={(event) =>
                setRoleId(event.target.value ? parseInt(event.target.value) : '')
              }
              className={styles.select}
            >
              <option value="">Select a role</option>
              {activeRoles.map((role) => (
                <option key={role.id} value={role.id}>
                  {role.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className={styles.row}>
          <div className={styles.field}>
            <label htmlFor="startDate" className={styles.label}>
              Start Date <span className={styles.required}>*</span>
            </label>
            <input
              id="startDate"
              type="date"
              value={startDate}
              onChange={(event) => {
                setStartDate(event.target.value);
                if (isEditMode) {
                  setEndDate(event.target.value);
                }
              }}
              className={styles.input}
            />
          </div>
          <div className={styles.field}>
            <label htmlFor="endDate" className={styles.label}>
              End Date <span className={styles.required}>*</span>
            </label>
            <input
              id="endDate"
              type="date"
              value={endDate}
              onChange={(event) => {
                setEndDate(event.target.value);
                if (isEditMode) {
                  setStartDate(event.target.value);
                }
              }}
              min={startDate}
              className={styles.input}
              disabled={isEditMode}
            />
          </div>
        </div>

        {!isEditMode ? (
          <>
            <div className={styles.helperText}>
              One shift will be created for each day within this date range.
            </div>
            {startDate && endDate && startDate <= endDate && (
              <div className={styles.dateRangeInfo}>
                {startDate === endDate
                  ? '1 shift will be created'
                  : `${daysBetween(startDate, endDate)} shifts will be created (one per day)`}
              </div>
            )}
          </>
        ) : (
          <div className={styles.helperText}>
            Editing a single shift. End date is locked to match start date.
          </div>
        )}

        <div className={styles.row}>
          <div className={styles.field}>
            <label htmlFor="startTime" className={styles.label}>
              Start Time <span className={styles.required}>*</span>
            </label>
            <input
              id="startTime"
              type="time"
              value={startTime}
              onChange={(event) => setStartTime(event.target.value)}
              className={styles.input}
            />
          </div>
          <div className={styles.field}>
            <label htmlFor="endTime" className={styles.label}>
              End Time <span className={styles.required}>*</span>
            </label>
            <input
              id="endTime"
              type="time"
              value={endTime}
              onChange={(event) => setEndTime(event.target.value)}
              className={styles.input}
            />
          </div>
        </div>

        <div className={styles.row}>
          <div className={styles.field}>
            <label htmlFor="breakDuration" className={styles.label}>
              Break (minutes)
            </label>
            <input
              id="breakDuration"
              type="number"
              min="0"
              step="5"
              value={breakDuration}
              onChange={(event) => setBreakDuration(event.target.value)}
              className={styles.input}
              placeholder="30"
            />
          </div>
          <div className={styles.field}>
            <label htmlFor="staffRequired" className={styles.label}>
              Staff Required
            </label>
            <input
              id="staffRequired"
              type="number"
              min="1"
              value={staffRequired}
              onChange={(event) => setStaffRequired(event.target.value)}
              className={styles.input}
              placeholder="1"
            />
          </div>
        </div>

        <div className={styles.field}>
          <label htmlFor="notes" className={styles.label}>
            Notes
          </label>
          <textarea
            id="notes"
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            className={styles.textarea}
            placeholder="Optional notes about this shift"
            rows={3}
          />
        </div>

        <div className={styles.actions}>
          <Button variant="secondary" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Saving...' : 'Save'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function daysBetween(start: string, end: string): number {
  const startDate = new Date(start);
  const endDate = new Date(end);
  const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
  return Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1;
}
