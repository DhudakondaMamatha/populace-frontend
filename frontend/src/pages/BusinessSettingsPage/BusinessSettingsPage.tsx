import { useState, useEffect, useCallback } from 'react';
import { useBusinessStore, useToastStore } from '../../stores';
import { Button } from '../../components/ui/Button';
import { Toggle } from '../../ui/components/Toggle';
import { PageLoading } from '../../components/feedback/PageLoading';
import { ErrorMessage } from '../../components/feedback/ErrorMessage';
import { COVERAGE_WINDOW_OPTIONS, AllocationRule } from '../../models/business.types';
import styles from './BusinessSettingsPage.module.css';

export function BusinessSettingsPage() {
  const {
    settings, allocationRules, isLoading, error,
    fetchSettings, updateSettings,
    fetchAllocationRules, updateAllocationRules,
  } = useBusinessStore();
  const { showSuccess, showError } = useToastStore();

  const [coverageWindowMinutes, setCoverageWindowMinutes] = useState<number>(30);
  const [toleranceOverPercentage, setToleranceOverPercentage] = useState('');
  const [toleranceUnderPercentage, setToleranceUnderPercentage] = useState('');
  const [localRules, setLocalRules] = useState<AllocationRule[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    fetchSettings();
    fetchAllocationRules();
  }, [fetchSettings, fetchAllocationRules]);

  useEffect(() => {
    if (settings) {
      setCoverageWindowMinutes(settings.coverageWindowMinutes);
      setToleranceOverPercentage(settings.toleranceOverPercentage.toString());
      setToleranceUnderPercentage(settings.toleranceUnderPercentage.toString());
    }
  }, [settings]);

  useEffect(() => {
    if (allocationRules.length > 0) {
      setLocalRules([...allocationRules]);
    }
  }, [allocationRules]);

  const handleToggleRule = useCallback((ruleKey: string) => {
    setLocalRules(prev =>
      prev.map(r => ({ ...r, enabled: r.ruleKey === ruleKey }))
    );
  }, []);

  function parsePercentage(value: string): number | undefined {
    const trimmed = value.trim();
    if (!trimmed) return undefined;
    const parsed = parseFloat(trimmed);
    return isNaN(parsed) ? undefined : parsed;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError('');

    const overPct = parsePercentage(toleranceOverPercentage);
    const underPct = parsePercentage(toleranceUnderPercentage);

    if (overPct !== undefined && overPct < 0) {
      setFormError('Tolerance over percentage must be >= 0');
      return;
    }

    if (underPct !== undefined && underPct < 0) {
      setFormError('Tolerance under percentage must be >= 0');
      return;
    }

    setIsSaving(true);
    try {
      await Promise.all([
        updateSettings({
          coverageWindowMinutes,
          toleranceOverPercentage: overPct,
          toleranceUnderPercentage: underPct,
        }),
        localRules.length > 0
          ? updateAllocationRules({
              rules: localRules.map(r => ({
                ruleKey: r.ruleKey,
                enabled: r.enabled,
                priority: r.priority,
              })),
            })
          : Promise.resolve(),
      ]);
      showSuccess('Settings saved successfully');
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Failed to save settings');
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading && !settings) {
    return <PageLoading />;
  }

  if (error && !settings) {
    return <ErrorMessage message={error} onRetry={fetchSettings} />;
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>Business Settings</h1>
        <p className={styles.subtitle}>Configure scheduling engine parameters</p>
      </div>

      <form onSubmit={handleSubmit} className={styles.form}>
        {formError && <div className={styles.error}>{formError}</div>}

        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>Coverage Settings</h3>

          <div className={styles.field}>
            <label htmlFor="coverageWindowMinutes" className={styles.label}>
              Coverage Window
            </label>
            <select
              id="coverageWindowMinutes"
              value={coverageWindowMinutes}
              onChange={(e) => setCoverageWindowMinutes(Number(e.target.value))}
              className={styles.select}
            >
              {COVERAGE_WINDOW_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <p className={styles.hint}>
              Time window size for coverage calculations
            </p>
          </div>
        </div>

        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>Hour Tolerance</h3>
          <p className={styles.sectionHint}>
            Tolerance percentage for staff hour distribution
          </p>

          <div className={styles.row}>
            <div className={styles.field}>
              <label htmlFor="toleranceOverPercentage" className={styles.label}>
                Tolerance Over (%)
              </label>
              <input
                id="toleranceOverPercentage"
                type="number"
                step="0.5"
                min="0"
                value={toleranceOverPercentage}
                onChange={(e) => setToleranceOverPercentage(e.target.value)}
                className={styles.input}
                placeholder="e.g., 3"
              />
            </div>
            <div className={styles.field}>
              <label htmlFor="toleranceUnderPercentage" className={styles.label}>
                Tolerance Under (%)
              </label>
              <input
                id="toleranceUnderPercentage"
                type="number"
                step="0.5"
                min="0"
                value={toleranceUnderPercentage}
                onChange={(e) => setToleranceUnderPercentage(e.target.value)}
                className={styles.input}
                placeholder="e.g., 10"
              />
            </div>
          </div>
        </div>

        {localRules.length > 0 && (
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Allocation Priority Rules</h3>
            <p className={styles.sectionHint}>
              Select how the scheduling engine prioritizes staff when filling shifts.
            </p>

            <div className={styles.ruleList}>
              {localRules.map((rule) => (
                <div key={rule.ruleKey} className={styles.ruleItem}>
                  <Toggle
                    checked={rule.enabled}
                    onChange={() => handleToggleRule(rule.ruleKey)}
                  />
                  <span className={`${styles.ruleLabel} ${!rule.enabled ? styles.ruleLabelDisabled : ''}`}>
                    {rule.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className={styles.actions}>
          <Button variant="primary" type="submit" disabled={isSaving}>
            {isSaving ? 'Saving...' : 'Save Settings'}
          </Button>
        </div>
      </form>
    </div>
  );
}
