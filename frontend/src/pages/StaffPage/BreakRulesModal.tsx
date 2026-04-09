import { useState, useEffect } from 'react';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { StaffRole, BreakRulesUpdateRequest } from '../../models/staff.types';
import { staffApi } from '../../api/staff.api';
import styles from './BreakRulesModal.module.css';

interface BreakRulesModalProps {
  isOpen: boolean;
  onClose: () => void;
  staffId: number;
  staffName: string;
  onSave: () => void;
}

export function BreakRulesModal({
  isOpen,
  onClose,
  staffId,
  staffName,
  onSave,
}: BreakRulesModalProps) {
  const [staffRoles, setStaffRoles] = useState<StaffRole[]>([]);
  const [selectedRole, setSelectedRole] = useState<StaffRole | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  const [minBreakMinutes, setMinBreakMinutes] = useState('');
  const [maxBreakMinutes, setMaxBreakMinutes] = useState('');
  const [maxBreakDurationMinutes, setMaxBreakDurationMinutes] = useState('');
  const [minWorkMinutesBeforeBreak, setMinWorkMinutesBeforeBreak] = useState('');
  const [maxContinuousWorkMinutes, setMaxContinuousWorkMinutes] = useState('');

  useEffect(() => {
    if (isOpen) {
      loadStaffRoles();
    }
  }, [isOpen, staffId]);

  useEffect(() => {
    if (selectedRole) {
      setMinBreakMinutes(
        selectedRole.minBreakMinutes?.toString() ?? ''
      );
      setMaxBreakMinutes(
        selectedRole.maxBreakMinutes?.toString() ?? ''
      );
      setMaxBreakDurationMinutes(
        selectedRole.maxBreakDurationMinutes?.toString() ?? ''
      );
      setMinWorkMinutesBeforeBreak(
        selectedRole.minWorkMinutesBeforeBreak?.toString() ?? ''
      );
      setMaxContinuousWorkMinutes(
        selectedRole.maxContinuousWorkMinutes?.toString() ?? ''
      );
    } else {
      resetForm();
    }
  }, [selectedRole]);

  async function loadStaffRoles() {
    setIsLoading(true);
    setError('');
    try {
      const roles = await staffApi.getStaffRoles(staffId);
      setStaffRoles(roles);
      if (roles.length > 0) {
        setSelectedRole(roles[0]);
      }
    } catch (err) {
      setError('Failed to load staff roles');
    } finally {
      setIsLoading(false);
    }
  }

  function resetForm() {
    setMinBreakMinutes('');
    setMaxBreakMinutes('');
    setMaxBreakDurationMinutes('');
    setMinWorkMinutesBeforeBreak('');
    setMaxContinuousWorkMinutes('');
  }

  function parseNumber(value: string): number | null {
    const trimmed = value.trim();
    if (!trimmed) return null;
    const parsed = parseInt(trimmed, 10);
    return isNaN(parsed) ? null : parsed;
  }

  async function handleSave() {
    if (!selectedRole) return;

    setError('');
    setIsSaving(true);

    const minValue = parseNumber(minBreakMinutes);
    const maxValue = parseNumber(maxBreakMinutes);
    const maxDurationValue = parseNumber(maxBreakDurationMinutes);
    const minWorkBeforeBreak = parseNumber(minWorkMinutesBeforeBreak);
    const maxContinuousWork = parseNumber(maxContinuousWorkMinutes);

    if (minValue !== null && maxValue !== null && maxValue < minValue) {
      setError('Max break minutes must be greater than or equal to min');
      setIsSaving(false);
      return;
    }

    if (minWorkBeforeBreak !== null && (minWorkBeforeBreak < 30 || minWorkBeforeBreak > 480)) {
      setError('Min work before break must be between 30 and 480 minutes');
      setIsSaving(false);
      return;
    }

    if (maxContinuousWork !== null && (maxContinuousWork < 60 || maxContinuousWork > 480)) {
      setError('Max continuous work must be between 60 and 480 minutes');
      setIsSaving(false);
      return;
    }

    try {
      const request: BreakRulesUpdateRequest = {
        minBreakMinutes: minValue,
        maxBreakMinutes: maxValue,
        maxBreakDurationMinutes: maxDurationValue,
        minWorkMinutesBeforeBreak: minWorkBeforeBreak,
        maxContinuousWorkMinutes: maxContinuousWork,
      };

      await staffApi.updateBreakRules(staffId, selectedRole.roleId, request);
      await loadStaffRoles();
      onSave();
    } catch (err) {
      setError('Failed to save break rules');
    } finally {
      setIsSaving(false);
    }
  }

  async function handleClear() {
    if (!selectedRole) return;

    setError('');
    setIsSaving(true);

    try {
      await staffApi.clearBreakRules(staffId, selectedRole.roleId);
      resetForm();
      await loadStaffRoles();
      onSave();
    } catch (err) {
      setError('Failed to clear break rules');
    } finally {
      setIsSaving(false);
    }
  }

  function handleRoleSelect(role: StaffRole) {
    setSelectedRole(role);
    setError('');
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Break Rules - ${staffName}`}
      size="md"
      closeOnOverlayClick={false}
    >
      <div className={styles.container}>
        {error && <div className={styles.error}>{error}</div>}

        {isLoading ? (
          <div className={styles.loading}>Loading roles...</div>
        ) : staffRoles.length === 0 ? (
          <div className={styles.empty}>No roles assigned to this staff member</div>
        ) : (
          <>
            <div className={styles.roleSelector}>
              <label className={styles.label}>Select Role</label>
              <div className={styles.roleList}>
                {staffRoles.map((role) => (
                  <button
                    key={role.id}
                    type="button"
                    className={`${styles.roleButton} ${
                      selectedRole?.id === role.id ? styles.roleButtonActive : ''
                    }`}
                    onClick={() => handleRoleSelect(role)}
                  >
                    <span className={styles.roleName}>{role.roleName}</span>
                    {role.hasBreakOverride && (
                      <span className={styles.overrideBadge}>Custom</span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {selectedRole && (
              <div className={styles.form}>
                <div className={styles.field}>
                  <label htmlFor="minBreakMinutes" className={styles.label}>
                    Minimum Break (minutes)
                  </label>
                  <input
                    id="minBreakMinutes"
                    type="number"
                    min="1"
                    value={minBreakMinutes}
                    onChange={(e) => setMinBreakMinutes(e.target.value)}
                    className={styles.input}
                    placeholder="e.g., 15"
                  />
                  <span className={styles.hint}>
                    Minimum break duration required
                  </span>
                </div>

                <div className={styles.field}>
                  <label htmlFor="maxBreakMinutes" className={styles.label}>
                    Maximum Break (minutes)
                  </label>
                  <input
                    id="maxBreakMinutes"
                    type="number"
                    min="1"
                    value={maxBreakMinutes}
                    onChange={(e) => setMaxBreakMinutes(e.target.value)}
                    className={styles.input}
                    placeholder="e.g., 60"
                  />
                  <span className={styles.hint}>
                    Maximum break duration allowed
                  </span>
                </div>

                <div className={styles.field}>
                  <label htmlFor="maxBreakDurationMinutes" className={styles.label}>
                    Maximum Single Break Duration (minutes)
                  </label>
                  <input
                    id="maxBreakDurationMinutes"
                    type="number"
                    min="1"
                    value={maxBreakDurationMinutes}
                    onChange={(e) => setMaxBreakDurationMinutes(e.target.value)}
                    className={styles.input}
                    placeholder="e.g., 30"
                  />
                  <span className={styles.hint}>
                    Maximum duration for a single break period
                  </span>
                </div>

                <div className={styles.field}>
                  <label htmlFor="minWorkMinutesBeforeBreak" className={styles.label}>
                    Min Work Before Break (minutes)
                  </label>
                  <input
                    id="minWorkMinutesBeforeBreak"
                    type="number"
                    min="30"
                    max="480"
                    step="30"
                    value={minWorkMinutesBeforeBreak}
                    onChange={(e) => setMinWorkMinutesBeforeBreak(e.target.value)}
                    className={styles.input}
                    placeholder="e.g., 180"
                  />
                  <span className={styles.hint}>
                    Minimum work time before break is required (30-480 mins)
                  </span>
                </div>

                <div className={styles.field}>
                  <label htmlFor="maxContinuousWorkMinutes" className={styles.label}>
                    Max Continuous Work (minutes)
                  </label>
                  <input
                    id="maxContinuousWorkMinutes"
                    type="number"
                    min="60"
                    max="480"
                    step="30"
                    value={maxContinuousWorkMinutes}
                    onChange={(e) => setMaxContinuousWorkMinutes(e.target.value)}
                    className={styles.input}
                    placeholder="e.g., 300"
                  />
                  <span className={styles.hint}>
                    Maximum continuous work before break is mandatory (60-480 mins)
                  </span>
                </div>

                {selectedRole.hasBreakOverride && (
                  <div className={styles.clearSection}>
                    <Button
                      variant="secondary"
                      type="button"
                      onClick={handleClear}
                      disabled={isSaving}
                    >
                      Clear Overrides
                    </Button>
                    <span className={styles.clearHint}>
                      Remove custom rules and use business defaults
                    </span>
                  </div>
                )}
              </div>
            )}
          </>
        )}

        <div className={styles.actions}>
          <Button variant="secondary" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="primary"
            type="button"
            onClick={handleSave}
            disabled={isSaving || !selectedRole}
          >
            {isSaving ? 'Saving...' : 'Save'}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
