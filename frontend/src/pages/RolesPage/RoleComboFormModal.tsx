import { useState, useEffect } from 'react';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { useRolesStore } from '../../stores';
import { RoleCombo, RoleComboCreateRequest } from '../../models/roleCombo.types';
import styles from './RoleComboFormModal.module.css';

interface RoleComboFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: RoleComboCreateRequest) => Promise<void>;
  combo?: RoleCombo | null;
  isLoading?: boolean;
}

export function RoleComboFormModal({
  isOpen,
  onClose,
  onSave,
  combo,
  isLoading = false,
}: RoleComboFormModalProps) {
  const { roles } = useRolesStore();
  const activeRoles = roles.filter((r) => r.active);

  const [name, setName] = useState('');
  const [color, setColor] = useState('#8B5CF6');
  const [selectedRoleIds, setSelectedRoleIds] = useState<Set<number>>(new Set());
  const [error, setError] = useState('');

  const isEditMode = !!combo;
  const title = isEditMode ? 'Edit Role Combo' : 'Add Role Combo';

  useEffect(() => {
    if (combo) {
      setName(combo.name);
      setColor(combo.color || '#8B5CF6');
      setSelectedRoleIds(new Set(combo.roles.map((r) => r.roleId)));
    } else {
      resetForm();
    }
    setError('');
  }, [combo, isOpen]);

  function resetForm() {
    setName('');
    setColor('#8B5CF6');
    setSelectedRoleIds(new Set());
  }

  function toggleRole(roleId: number) {
    setSelectedRoleIds((prev) => {
      const next = new Set(prev);
      if (next.has(roleId)) {
        next.delete(roleId);
      } else {
        next.add(roleId);
      }
      return next;
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Combo name is required');
      return;
    }

    if (selectedRoleIds.size < 2) {
      setError('At least 2 roles must be selected');
      return;
    }

    try {
      await onSave({
        name: name.trim(),
        color: color || undefined,
        roleIds: Array.from(selectedRoleIds),
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save role combo');
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="md" closeOnOverlayClick={false}>
      <form onSubmit={handleSubmit} className={styles.form}>
        {error && <div className={styles.error}>{error}</div>}

        <div className={styles.section}>
          <h4 className={styles.sectionTitle}>Basic Information</h4>
          <div className={styles.row}>
            <div className={styles.field}>
              <label htmlFor="comboName" className={styles.label}>
                Name <span className={styles.required}>*</span>
              </label>
              <input
                id="comboName"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={styles.input}
                placeholder="e.g., Chef / Waiter"
                autoFocus
              />
            </div>
            <div className={styles.fieldSmall}>
              <label htmlFor="comboColor" className={styles.label}>
                Color
              </label>
              <input
                id="comboColor"
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className={styles.colorInput}
              />
            </div>
          </div>
        </div>

        <div className={styles.section}>
          <h4 className={styles.sectionTitle}>
            Select Roles <span className={styles.required}>*</span>
            <span className={styles.sectionHint}> (minimum 2)</span>
          </h4>
          <div className={styles.roleList}>
            {activeRoles.map((role) => (
              <label key={role.id} className={styles.roleCheckItem}>
                <input
                  type="checkbox"
                  checked={selectedRoleIds.has(role.id)}
                  onChange={() => toggleRole(role.id)}
                  className={styles.checkbox}
                />
                <span
                  className={styles.roleColorDot}
                  style={{ backgroundColor: role.color || '#6b7280' }}
                />
                <span className={styles.roleCheckLabel}>{role.name}</span>
              </label>
            ))}
            {activeRoles.length === 0 && (
              <p className={styles.sectionHint}>No active roles found. Please create roles first.</p>
            )}
          </div>
        </div>

        <div className={styles.actions}>
          <Button variant="secondary" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" type="submit" disabled={isLoading}>
            {isLoading ? 'Saving...' : 'Save'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
