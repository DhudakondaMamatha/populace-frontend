import { useState, useEffect } from 'react';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { useRolesStore } from '../../stores';
import { Staff } from '../../models/staff.types';
import styles from './AssignmentModal.module.css';

interface RoleAssignmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (roleIds: number[]) => Promise<void>;
  staff: Staff | null;
  isLoading?: boolean;
}

export function RoleAssignmentModal({
  isOpen,
  onClose,
  onSave,
  staff,
  isLoading = false,
}: RoleAssignmentModalProps) {
  const { roles, fetchRoles } = useRolesStore();
  const [selectedRoleIds, setSelectedRoleIds] = useState<number[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      fetchRoles();
    }
  }, [isOpen, fetchRoles]);

  useEffect(() => {
    if (staff && roles.length > 0) {
      // Get role IDs directly from staff (roles now contain id + name)
      const staffRoleIds = staff.roles.map((r) => r.id);
      setSelectedRoleIds(staffRoleIds);
    } else {
      setSelectedRoleIds([]);
    }
    setError('');
  }, [staff, roles, isOpen]);

  function handleToggleRole(roleId: number) {
    setSelectedRoleIds((prev) =>
      prev.includes(roleId)
        ? prev.filter((id) => id !== roleId)
        : [...prev, roleId]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    try {
      await onSave(selectedRoleIds);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to assign roles');
    }
  }

  const activeRoles = roles.filter((r) => r.active);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Assign Roles - ${staff?.firstName} ${staff?.lastName}`}
      size="md"
    >
      <form onSubmit={handleSubmit} className={styles.form}>
        {error && <div className={styles.error}>{error}</div>}

        <p className={styles.description}>
          Select the roles this staff member can perform.
        </p>

        <div className={styles.checkboxList}>
          {activeRoles.length === 0 ? (
            <p className={styles.empty}>No active roles available</p>
          ) : (
            activeRoles.map((role) => (
              <label key={role.id} className={styles.checkboxItem}>
                <input
                  type="checkbox"
                  checked={selectedRoleIds.includes(role.id)}
                  onChange={() => handleToggleRole(role.id)}
                  className={styles.checkbox}
                />
                <div className={styles.checkboxContent}>
                  <span className={styles.checkboxLabel}>{role.name}</span>
                  {role.description && (
                    <span className={styles.checkboxDescription}>
                      {role.description}
                    </span>
                  )}
                </div>
              </label>
            ))
          )}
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
