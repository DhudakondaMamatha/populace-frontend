import { useState, useEffect } from 'react';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { Staff } from '../../models/staff.types';
import {
  Compensation,
  CompensationType,
  CompensationCreateRequest,
  CompensationFieldError,
} from '../../models/compensation.types';
import { compensationApi } from '../../api/compensation.api';
import styles from './CompensationFormModal.module.css';

interface CompensationFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  staff: Staff | null;
}

const COMPENSATION_TYPES: { value: CompensationType; label: string }[] = [
  { value: 'hourly', label: 'Hourly' },
  { value: 'monthly', label: 'Monthly' },
];

export function CompensationFormModal({
  isOpen,
  onClose,
  onSave,
  staff,
}: CompensationFormModalProps) {
  const [compensationType, setCompensationType] = useState<CompensationType>('hourly');
  const [hourlyRate, setHourlyRate] = useState('');
  const [monthlySalary, setMonthlySalary] = useState('');
  const [effectiveFrom, setEffectiveFrom] = useState('');
  const [effectiveTo, setEffectiveTo] = useState('');

  const [currentCompensation, setCurrentCompensation] = useState<Compensation | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const isEditMode = !!currentCompensation;
  const isMonthly = compensationType === 'monthly';

  useEffect(() => {
    if (isOpen && staff) {
      loadCurrentCompensation();
    }
  }, [isOpen, staff]);

  useEffect(() => {
    if (currentCompensation) {
      setCompensationType(currentCompensation.compensationType);
      setHourlyRate(currentCompensation.hourlyRate?.toString() || '');
      setMonthlySalary(currentCompensation.monthlySalary?.toString() || '');
      setEffectiveFrom(currentCompensation.effectiveFrom || '');
      setEffectiveTo(currentCompensation.effectiveTo || '');
    } else {
      resetForm();
    }
  }, [currentCompensation]);

  async function loadCurrentCompensation() {
    if (!staff) return;
    setIsLoading(true);
    setError('');
    try {
      const comp = await compensationApi.getCurrent(staff.id);
      setCurrentCompensation(comp);
    } catch {
      setCurrentCompensation(null);
    } finally {
      setIsLoading(false);
    }
  }

  function resetForm() {
    setCompensationType('hourly');
    setHourlyRate('');
    setMonthlySalary('');
    setEffectiveFrom(new Date().toISOString().split('T')[0]);
    setEffectiveTo('');
    setError('');
    setFieldErrors({});
  }

  function handleClose() {
    resetForm();
    setCurrentCompensation(null);
    onClose();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!staff) return;

    setError('');
    setFieldErrors({});

    const request: CompensationCreateRequest = {
      compensationType,
      hourlyRate: parseFloat(hourlyRate) || 0,
      effectiveFrom,
      effectiveTo: effectiveTo || undefined,
    };

    if (isMonthly) {
      request.monthlySalary = parseFloat(monthlySalary) || 0;
    }

    setIsSaving(true);
    try {
      if (isEditMode && currentCompensation) {
        await compensationApi.update(currentCompensation.id, request);
      } else {
        await compensationApi.create(staff.id, request);
      }
      onSave();
      handleClose();
    } catch (err: unknown) {
      handleApiError(err);
    } finally {
      setIsSaving(false);
    }
  }

  function handleApiError(err: unknown) {
    if (err && typeof err === 'object' && 'response' in err) {
      const response = (err as { response?: { data?: { errors?: CompensationFieldError[]; message?: string } } }).response;
      const data = response?.data;

      if (data?.errors && Array.isArray(data.errors)) {
        const errors: Record<string, string> = {};
        data.errors.forEach((fieldError: CompensationFieldError) => {
          errors[fieldError.field] = fieldError.message;
        });
        setFieldErrors(errors);
        setError('Please correct the errors below');
      } else if (data?.message) {
        setError(data.message);
      } else {
        setError('Failed to save compensation');
      }
    } else {
      setError(err instanceof Error ? err.message : 'Failed to save compensation');
    }
  }

  if (!staff) return null;

  const title = isEditMode ? 'Edit Compensation' : 'Add Compensation';
  const staffName = `${staff.firstName} ${staff.lastName}`;

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title={title} size="md">
      {isLoading ? (
        <div className={styles.loading}>Loading compensation data...</div>
      ) : (
        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.staffInfo}>
            Staff Member: <strong>{staffName}</strong>
          </div>

          {error && <div className={styles.error}>{error}</div>}

          <div className={styles.field}>
            <label htmlFor="compensationType" className={styles.label}>
              Compensation Type <span className={styles.required}>*</span>
            </label>
            <select
              id="compensationType"
              value={compensationType}
              onChange={(e) => setCompensationType(e.target.value as CompensationType)}
              className={styles.select}
            >
              {COMPENSATION_TYPES.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
            {fieldErrors.compensationType && (
              <span className={styles.fieldError}>{fieldErrors.compensationType}</span>
            )}
          </div>

          {isMonthly ? (
            <>
              <div className={styles.field}>
                <label htmlFor="monthlySalary" className={styles.label}>
                  Monthly Salary <span className={styles.required}>*</span>
                </label>
                <input
                  id="monthlySalary"
                  type="number"
                  step="0.01"
                  min="0"
                  value={monthlySalary}
                  onChange={(e) => setMonthlySalary(e.target.value)}
                  className={styles.input}
                  placeholder="5000.00"
                />
                {fieldErrors.monthlySalary && (
                  <span className={styles.fieldError}>{fieldErrors.monthlySalary}</span>
                )}
              </div>

              <div className={styles.field}>
                <label htmlFor="hourlyRate" className={styles.label}>
                  Hourly Rate (for estimation only)
                </label>
                <input
                  id="hourlyRate"
                  type="number"
                  step="0.01"
                  min="0"
                  value={hourlyRate}
                  onChange={(e) => setHourlyRate(e.target.value)}
                  className={styles.input}
                  placeholder="Optional"
                />
                <span className={styles.helperText}>
                  Used for scheduling cost estimation only. Leave blank to auto-calculate.
                </span>
                {fieldErrors.hourlyRate && (
                  <span className={styles.fieldError}>{fieldErrors.hourlyRate}</span>
                )}
              </div>
            </>
          ) : (
            <div className={styles.field}>
              <label htmlFor="hourlyRate" className={styles.label}>
                Hourly Rate <span className={styles.required}>*</span>
              </label>
              <input
                id="hourlyRate"
                type="number"
                step="0.01"
                min="0"
                value={hourlyRate}
                onChange={(e) => setHourlyRate(e.target.value)}
                className={styles.input}
                placeholder="25.00"
              />
              {fieldErrors.hourlyRate && (
                <span className={styles.fieldError}>{fieldErrors.hourlyRate}</span>
              )}
            </div>
          )}

          <div className={styles.row}>
            <div className={styles.field}>
              <label htmlFor="effectiveFrom" className={styles.label}>
                Effective From <span className={styles.required}>*</span>
              </label>
              <input
                id="effectiveFrom"
                type="date"
                value={effectiveFrom}
                onChange={(e) => setEffectiveFrom(e.target.value)}
                className={styles.input}
              />
              {fieldErrors.effectiveFrom && (
                <span className={styles.fieldError}>{fieldErrors.effectiveFrom}</span>
              )}
            </div>
            <div className={styles.field}>
              <label htmlFor="effectiveTo" className={styles.label}>
                Effective To
              </label>
              <input
                id="effectiveTo"
                type="date"
                value={effectiveTo}
                onChange={(e) => setEffectiveTo(e.target.value)}
                className={styles.input}
              />
              <span className={styles.helperText}>Leave blank for ongoing</span>
              {fieldErrors.effectiveTo && (
                <span className={styles.fieldError}>{fieldErrors.effectiveTo}</span>
              )}
            </div>
          </div>

          <div className={styles.actions}>
            <Button variant="secondary" type="button" onClick={handleClose}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={isSaving}>
              {isSaving ? 'Saving...' : 'Save'}
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
