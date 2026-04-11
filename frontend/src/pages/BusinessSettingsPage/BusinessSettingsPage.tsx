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
  const [maxWeeklyHoursCap, setMaxWeeklyHoursCap] = useState('');
  const [maxConsecutiveDays, setMaxConsecutiveDays] = useState('');
  const [minRestBetweenShiftsHours, setMinRestBetweenShiftsHours] = useState('');
  const [minBreakDurationMinutes, setMinBreakDurationMinutes] = useState('');
  const [maxContinuousWorkMinutes, setMaxContinuousWorkMinutes] = useState('');
  const [minWorkBeforeBreakMinutes, setMinWorkBeforeBreakMinutes] = useState('');
  const [defaultMaxBreaksPerShift, setDefaultMaxBreaksPerShift] = useState('');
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
      setMaxWeeklyHoursCap(settings.maxWeeklyHoursCap?.toString() ?? '');
      setMaxConsecutiveDays(settings.maxConsecutiveDays?.toString() ?? '');
      setMinRestBetweenShiftsHours(settings.minRestBetweenShiftsHours?.toString() ?? '');
      setMinBreakDurationMinutes(settings.minBreakDurationMinutes?.toString() ?? '');
      setMaxContinuousWorkMinutes(settings.maxContinuousWorkMinutes?.toString() ?? '');
      setMinWorkBeforeBreakMinutes(settings.minWorkBeforeBreakMinutes?.toString() ?? '');
      setDefaultMaxBreaksPerShift(settings.defaultMaxBreaksPerShift?.toString() ?? '');
    }
  }, [settings]);

  useEffect(() => {
    if (allocationRules.length > 0) {
      setLocalRules([...allocationRules]);
    }
  }, [allocationRules]);

  const handleToggleRule = useCallback((ruleKey: string) => {
    const sortingRules = ['cheapest', 'expertise', 'hours_available'];
    setLocalRules(prev => {
      if (sortingRules.includes(ruleKey)) {
        // Radio behavior: enabling one sorting rule disables the other two
        const currentRule = prev.find(r => r.ruleKey === ruleKey);
        if (currentRule?.enabled) return prev; // already enabled, don't allow disabling
        return prev.map(r => {
          if (r.ruleKey === ruleKey) return { ...r, enabled: true };
          if (sortingRules.includes(r.ruleKey)) return { ...r, enabled: false };
          return r;
        });
      }
      // Feature flags: normal toggle
      return prev.map(r => r.ruleKey === ruleKey ? { ...r, enabled: !r.enabled } : r);
    });
  }, []);

  function parsePercentage(value: string): number | undefined {
    const trimmed = value.trim();
    if (!trimmed) return undefined;
    const parsed = parseFloat(trimmed);
    return isNaN(parsed) ? undefined : parsed;
  }

  function parseOptionalInt(value: string): number | null | undefined {
    const trimmed = value.trim();
    if (!trimmed) return undefined;
    const parsed = parseInt(trimmed, 10);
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
          maxWeeklyHoursCap: parseOptionalInt(maxWeeklyHoursCap),
          maxConsecutiveDays: parseOptionalInt(maxConsecutiveDays),
          minRestBetweenShiftsHours: parseOptionalInt(minRestBetweenShiftsHours),
          minBreakDurationMinutes: parseOptionalInt(minBreakDurationMinutes),
          maxContinuousWorkMinutes: parseOptionalInt(maxContinuousWorkMinutes),
          minWorkBeforeBreakMinutes: parseOptionalInt(minWorkBeforeBreakMinutes),
          defaultMaxBreaksPerShift: parseOptionalInt(defaultMaxBreaksPerShift),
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

        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>Engine Constraints</h3>
          <p className={styles.sectionHint}>
            Hard limits enforced by the allocation engine. Leave blank to use system defaults.
          </p>

          <div className={styles.row}>
            <div className={styles.field}>
              <label htmlFor="maxWeeklyHoursCap" className={styles.label}>
                Max Weekly Hours
              </label>
              <input
                id="maxWeeklyHoursCap"
                type="number"
                step="1"
                min="1"
                value={maxWeeklyHoursCap}
                onChange={(e) => setMaxWeeklyHoursCap(e.target.value)}
                className={styles.input}
                placeholder="e.g., 40"
              />
            </div>
            <div className={styles.field}>
              <label htmlFor="maxConsecutiveDays" className={styles.label}>
                Max Consecutive Days
              </label>
              <input
                id="maxConsecutiveDays"
                type="number"
                step="1"
                min="1"
                value={maxConsecutiveDays}
                onChange={(e) => setMaxConsecutiveDays(e.target.value)}
                className={styles.input}
                placeholder="e.g., 6"
              />
            </div>
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label htmlFor="minRestBetweenShiftsHours" className={styles.label}>
                Min Rest Between Shifts (hours)
              </label>
              <input
                id="minRestBetweenShiftsHours"
                type="number"
                step="1"
                min="1"
                value={minRestBetweenShiftsHours}
                onChange={(e) => setMinRestBetweenShiftsHours(e.target.value)}
                className={styles.input}
                placeholder="e.g., 11"
              />
            </div>
            <div className={styles.field}>
              <label htmlFor="minBreakDurationMinutes" className={styles.label}>
                Min Break Duration (minutes)
              </label>
              <input
                id="minBreakDurationMinutes"
                type="number"
                step="1"
                min="1"
                value={minBreakDurationMinutes}
                onChange={(e) => setMinBreakDurationMinutes(e.target.value)}
                className={styles.input}
                placeholder="e.g., 30"
              />
            </div>
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label htmlFor="maxContinuousWorkMinutes" className={styles.label}>
                Max Continuous Work (minutes)
              </label>
              <input
                id="maxContinuousWorkMinutes"
                type="number"
                step="1"
                min="1"
                value={maxContinuousWorkMinutes}
                onChange={(e) => setMaxContinuousWorkMinutes(e.target.value)}
                className={styles.input}
                placeholder="e.g., 300"
              />
            </div>
            <div className={styles.field}>
              <label htmlFor="minWorkBeforeBreakMinutes" className={styles.label}>
                Min Work Before Break (minutes)
              </label>
              <input
                id="minWorkBeforeBreakMinutes"
                type="number"
                step="1"
                min="1"
                value={minWorkBeforeBreakMinutes}
                onChange={(e) => setMinWorkBeforeBreakMinutes(e.target.value)}
                className={styles.input}
                placeholder="e.g., 120"
              />
            </div>
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label htmlFor="defaultMaxBreaksPerShift" className={styles.label}>
                Max Breaks Per Shift
              </label>
              <input
                id="defaultMaxBreaksPerShift"
                type="number"
                step="1"
                min="1"
                value={defaultMaxBreaksPerShift}
                onChange={(e) => setDefaultMaxBreaksPerShift(e.target.value)}
                className={styles.input}
                placeholder="e.g., 2"
              />
            </div>
            <div className={styles.field} />
          </div>
        </div>

        {localRules.length > 0 && (
          <>
            <div className={styles.section}>
              <h3 className={styles.sectionTitle}>Staff Sorting Rule</h3>
              <p className={styles.sectionHint}>
                Choose how the scheduling engine ranks staff when filling shifts. Only one can be active.
              </p>

              <div className={styles.ruleList}>
                {localRules
                  .filter((rule) => ['cheapest', 'expertise', 'hours_available'].includes(rule.ruleKey))
                  .map((rule) => (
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

            <div className={styles.section}>
              <h3 className={styles.sectionTitle}>Allocation Features</h3>
              <p className={styles.sectionHint}>
                Enable or disable allocation engine features.
              </p>

              <div className={styles.ruleList}>
                {localRules
                  .filter((rule) => !['cheapest', 'expertise', 'hours_available'].includes(rule.ruleKey))
                  .map((rule) => (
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
          </>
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
