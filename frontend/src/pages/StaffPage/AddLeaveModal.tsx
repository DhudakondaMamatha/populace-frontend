import { useState, useEffect, FormEvent } from 'react';
import { LeaveType, LeaveRequestCreate } from '../../models/leave.types';
import styles from './AddLeaveModal.module.css';

interface AddLeaveModalProps {
  staffId: number;
  staffName: string;
  leaveTypes: LeaveType[];
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (request: LeaveRequestCreate) => Promise<void>;
}

export function AddLeaveModal({
  staffId,
  staffName,
  leaveTypes,
  isOpen,
  onClose,
  onSubmit,
}: AddLeaveModalProps) {
  const [leaveTypeId, setLeaveTypeId] = useState<number | ''>('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setLeaveTypeId('');
      setStartDate('');
      setEndDate('');
      setReason('');
      setError(null);
    }
  }, [isOpen]);

  const calculateDays = (start: string, end: string): number => {
    if (!start || !end) return 0;
    const startDate = new Date(start);
    const endDate = new Date(end);
    const diffTime = endDate.getTime() - startDate.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return diffDays > 0 ? diffDays : 0;
  };

  const totalDays = calculateDays(startDate, endDate);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!leaveTypeId || !startDate || !endDate) {
      setError('Please fill in all required fields');
      return;
    }

    if (new Date(endDate) < new Date(startDate)) {
      setError('End date must be after start date');
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit({
        staffId,
        leaveTypeId: leaveTypeId as number,
        startDate,
        endDate,
        totalDays,
        reason: reason || undefined,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create leave request');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <h2 className={styles.title}>Add Leave Request</h2>
          <button className={styles.closeButton} onClick={onClose}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className={styles.content}>
            <div className={styles.staffInfo}>
              For: <strong>{staffName}</strong>
            </div>

            {error && <div className={styles.error}>{error}</div>}

            <div className={styles.formGroup}>
              <label className={styles.label}>Leave Type *</label>
              <select
                className={styles.select}
                value={leaveTypeId}
                onChange={(e) => setLeaveTypeId(e.target.value ? Number(e.target.value) : '')}
                required
              >
                <option value="">Select leave type...</option>
                {leaveTypes.map((type) => (
                  <option key={type.id} value={type.id}>
                    {type.name} {type.paid ? '' : '(Unpaid)'}
                  </option>
                ))}
              </select>
            </div>

            <div className={styles.dateRow}>
              <div className={styles.formGroup}>
                <label className={styles.label}>Start Date *</label>
                <input
                  type="date"
                  className={styles.input}
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  required
                />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.label}>End Date *</label>
                <input
                  type="date"
                  className={styles.input}
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  min={startDate}
                  required
                />
              </div>
            </div>

            {totalDays > 0 && (
              <div className={styles.totalDays}>
                Total: <strong>{totalDays} day{totalDays !== 1 ? 's' : ''}</strong>
              </div>
            )}

            <div className={styles.formGroup}>
              <label className={styles.label}>Reason (optional)</label>
              <textarea
                className={styles.textarea}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Enter reason for leave..."
                rows={3}
              />
            </div>
          </div>

          <div className={styles.footer}>
            <button
              type="button"
              className={styles.cancelBtn}
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className={styles.submitBtn}
              disabled={isSubmitting || !leaveTypeId || !startDate || !endDate}
            >
              {isSubmitting ? 'Submitting...' : 'Submit'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
