import { useState, useEffect } from 'react';
import { Staff, WorkParameters, WorkParametersUpdateRequest } from '../../models/staff.types';
import { staffApi } from '../../api/staff.api';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { useToastStore } from '../../stores';
import styles from './WorkRulesModal.module.css';

interface WorkRulesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  staff: Staff | null;
}

export function WorkRulesModal({ isOpen, onClose, onSave, staff }: WorkRulesModalProps) {
  const { showSuccess, showError } = useToastStore();
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  const [workParams, setWorkParams] = useState<WorkParameters | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const [formData, setFormData] = useState<WorkParametersUpdateRequest>({
    minHoursPerDay: undefined,
    maxHoursPerDay: undefined,
    minHoursPerWeek: undefined,
    maxHoursPerWeek: undefined,
    minHoursPerMonth: undefined,
    maxHoursPerMonth: undefined,
    minDaysOffPerWeek: undefined,
    maxSitesPerDay: undefined,
    mustGoOnLeaveAfterDays: undefined,
    accruesOneDayLeaveAfterDays: undefined,
  });

  useEffect(() => {
    if (isOpen && staff) {
      loadWorkParams();
    }
  }, [isOpen, staff?.id]);

  async function loadWorkParams() {
    if (!staff) return;

    setIsFetching(true);
    try {
      const params = await staffApi.getWorkParameters(staff.id);
      setWorkParams(params);
      setFormData({
        minHoursPerDay: params.minHoursPerDay ?? undefined,
        maxHoursPerDay: params.maxHoursPerDay ?? undefined,
        minHoursPerWeek: params.minHoursPerWeek ?? undefined,
        maxHoursPerWeek: params.maxHoursPerWeek ?? undefined,
        minHoursPerMonth: params.minHoursPerMonth ?? undefined,
        maxHoursPerMonth: params.maxHoursPerMonth ?? undefined,
        minDaysOffPerWeek: params.minDaysOffPerWeek ?? undefined,
        maxSitesPerDay: params.maxSitesPerDay ?? undefined,
        mustGoOnLeaveAfterDays: staff.mustGoOnLeaveAfterDays ?? undefined,
        accruesOneDayLeaveAfterDays: staff.accruesOneDayLeaveAfterDays ?? undefined,
      });
    } catch (err) {
      showError('Failed to load work parameters');
    } finally {
      setIsFetching(false);
    }
  }

  function handleChange(field: keyof WorkParametersUpdateRequest, value: string) {
    const numValue = value === '' ? undefined : parseFloat(value);
    setFormData((prev) => ({ ...prev, [field]: numValue }));
    // Clear field error on change
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  function validateWorkRules(): boolean {
    const errors: Record<string, string> = {};

    const minDay = formData.minHoursPerDay;
    const maxDay = formData.maxHoursPerDay;
    const minWeek = formData.minHoursPerWeek;
    const maxWeek = formData.maxHoursPerWeek;
    const minMonth = formData.minHoursPerMonth;
    const maxMonth = formData.maxHoursPerMonth;

    // Daily hours between 0 and 24
    if (minDay != null && (minDay < 0 || minDay > 24)) {
      errors.minHoursPerDay = 'Must be between 0 and 24';
    }
    if (maxDay != null && (maxDay < 0 || maxDay > 24)) {
      errors.maxHoursPerDay = 'Must be between 0 and 24';
    }

    // min <= max for daily
    if (minDay != null && maxDay != null && minDay > maxDay) {
      errors.minHoursPerDay = 'Min cannot exceed max hours per day';
    }

    // min <= max for weekly
    if (minWeek != null && maxWeek != null && minWeek > maxWeek) {
      errors.minHoursPerWeek = 'Min cannot exceed max hours per week';
    }

    // min <= max for monthly
    if (minMonth != null && maxMonth != null && minMonth > maxMonth) {
      errors.minHoursPerMonth = 'Min cannot exceed max hours per month';
    }

    // minDaysOffPerWeek between 0 and 7
    if (formData.minDaysOffPerWeek != null && (formData.minDaysOffPerWeek < 0 || formData.minDaysOffPerWeek > 7)) {
      errors.minDaysOffPerWeek = 'Must be between 0 and 7';
    }

    // maxSitesPerDay >= 1
    if (formData.maxSitesPerDay != null && formData.maxSitesPerDay < 1) {
      errors.maxSitesPerDay = 'Must be at least 1';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSave() {
    if (!staff) return;

    if (!validateWorkRules()) return;

    setIsLoading(true);
    try {
      await staffApi.updateWorkParameters(staff.id, formData);
      showSuccess('Work rules updated successfully');
      onSave();
      onClose();
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Failed to update work rules');
    } finally {
      setIsLoading(false);
    }
  }

  async function handleResetToDefaults() {
    if (!staff) return;

    setIsLoading(true);
    try {
      await staffApi.deleteWorkParameters(staff.id);
      showSuccess('Work rules reset to business defaults');
      onSave();
      onClose();
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Failed to reset work rules');
    } finally {
      setIsLoading(false);
    }
  }

  if (!staff) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Edit Work Rules">
      {isFetching ? (
        <div className={styles.loading}>Loading...</div>
      ) : (
        <>
          <div className={styles.content}>
            <p className={styles.description}>
              Configure staff-specific work rules for {staff.firstName} {staff.lastName}.
              Leave fields empty to use business defaults.
            </p>

            <div className={styles.formGroup}>
              <label className={styles.label}>Daily Hours</label>
              <div className={styles.rangeInputs}>
                <input
                  type="number"
                  value={formData.minHoursPerDay ?? ''}
                  onChange={(e) => handleChange('minHoursPerDay', e.target.value)}
                  placeholder="Min"
                  min="0"
                  max="24"
                  step="0.5"
                  className={`${styles.input} ${fieldErrors.minHoursPerDay ? styles.inputError : ''}`}
                />
                <span className={styles.rangeSeparator}>to</span>
                <input
                  type="number"
                  value={formData.maxHoursPerDay ?? ''}
                  onChange={(e) => handleChange('maxHoursPerDay', e.target.value)}
                  placeholder="Max"
                  min="0"
                  max="24"
                  step="0.5"
                  className={`${styles.input} ${fieldErrors.maxHoursPerDay ? styles.inputError : ''}`}
                />
                <span className={styles.unit}>hours</span>
              </div>
              {fieldErrors.minHoursPerDay && <span className={styles.fieldError}>{fieldErrors.minHoursPerDay}</span>}
              {fieldErrors.maxHoursPerDay && <span className={styles.fieldError}>{fieldErrors.maxHoursPerDay}</span>}
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>Weekly Hours</label>
              <div className={styles.rangeInputs}>
                <input
                  type="number"
                  value={formData.minHoursPerWeek ?? ''}
                  onChange={(e) => handleChange('minHoursPerWeek', e.target.value)}
                  placeholder="Min"
                  min="0"
                  max="168"
                  step="1"
                  className={`${styles.input} ${fieldErrors.minHoursPerWeek ? styles.inputError : ''}`}
                />
                <span className={styles.rangeSeparator}>to</span>
                <input
                  type="number"
                  value={formData.maxHoursPerWeek ?? ''}
                  onChange={(e) => handleChange('maxHoursPerWeek', e.target.value)}
                  placeholder="Max"
                  min="0"
                  max="168"
                  step="1"
                  className={`${styles.input} ${fieldErrors.maxHoursPerWeek ? styles.inputError : ''}`}
                />
                <span className={styles.unit}>hours</span>
              </div>
              {fieldErrors.minHoursPerWeek && <span className={styles.fieldError}>{fieldErrors.minHoursPerWeek}</span>}
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>Monthly Hours</label>
              <div className={styles.rangeInputs}>
                <input
                  type="number"
                  value={formData.minHoursPerMonth ?? ''}
                  onChange={(e) => handleChange('minHoursPerMonth', e.target.value)}
                  placeholder="Min"
                  min="0"
                  step="1"
                  className={`${styles.input} ${fieldErrors.minHoursPerMonth ? styles.inputError : ''}`}
                />
                <span className={styles.rangeSeparator}>to</span>
                <input
                  type="number"
                  value={formData.maxHoursPerMonth ?? ''}
                  onChange={(e) => handleChange('maxHoursPerMonth', e.target.value)}
                  placeholder="Max"
                  min="0"
                  step="1"
                  className={styles.input}
                />
                <span className={styles.unit}>hours</span>
              </div>
              {fieldErrors.minHoursPerMonth && <span className={styles.fieldError}>{fieldErrors.minHoursPerMonth}</span>}
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>Minimum Days Off Per Week</label>
              <input
                type="number"
                value={formData.minDaysOffPerWeek ?? ''}
                onChange={(e) => handleChange('minDaysOffPerWeek', e.target.value)}
                placeholder="Default: 1"
                min="0"
                max="7"
                className={`${styles.input} ${fieldErrors.minDaysOffPerWeek ? styles.inputError : ''}`}
              />
              {fieldErrors.minDaysOffPerWeek && <span className={styles.fieldError}>{fieldErrors.minDaysOffPerWeek}</span>}
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>Max Sites Per Day</label>
              <input
                type="number"
                value={formData.maxSitesPerDay ?? ''}
                onChange={(e) => handleChange('maxSitesPerDay', e.target.value)}
                placeholder="Default: 1"
                min="1"
                step="1"
                className={`${styles.input} ${fieldErrors.maxSitesPerDay ? styles.inputError : ''}`}
              />
              {fieldErrors.maxSitesPerDay && <span className={styles.fieldError}>{fieldErrors.maxSitesPerDay}</span>}
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>Must Go On Leave After Consecutive Days</label>
              <input
                type="number"
                value={formData.mustGoOnLeaveAfterDays ?? ''}
                onChange={(e) => handleChange('mustGoOnLeaveAfterDays', e.target.value)}
                placeholder="Leave blank to disable"
                min="1"
                step="1"
                className={styles.input}
              />
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>Accrues One Day Leave After Days</label>
              <input
                type="number"
                value={formData.accruesOneDayLeaveAfterDays ?? ''}
                onChange={(e) => handleChange('accruesOneDayLeaveAfterDays', e.target.value)}
                placeholder="Leave blank to disable"
                min="1"
                step="1"
                className={styles.input}
              />
            </div>

            {workParams?.isOverride && (
              <button
                type="button"
                className={styles.resetButton}
                onClick={handleResetToDefaults}
                disabled={isLoading}
              >
                Reset to Business Defaults
              </button>
            )}
          </div>

          <div className={styles.actions}>
            <Button variant="secondary" onClick={onClose} disabled={isLoading}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleSave} disabled={isLoading}>
              {isLoading ? 'Saving...' : 'Save'}
            </Button>
          </div>
        </>
      )}
    </Modal>
  );
}
