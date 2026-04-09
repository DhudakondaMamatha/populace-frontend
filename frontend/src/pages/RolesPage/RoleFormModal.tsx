import { useState, useEffect } from 'react';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { Role, RoleCreateRequest } from '../../models/role.types';
import styles from './RoleFormModal.module.css';

interface RoleFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: RoleCreateRequest) => Promise<void>;
  role?: Role | null;
  isLoading?: boolean;
}

/**
 * Role Form Modal - Simplified to metadata only.
 *
 * Post-refactoring:
 * - Constraint fields have been moved to Staff (personal constraints) and Business (system caps)
 * - Role now only contains job description metadata
 */
export function RoleFormModal({
  isOpen,
  onClose,
  onSave,
  role,
  isLoading = false,
}: RoleFormModalProps) {
  // Basic Info (metadata only)
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState('#3B82F6');
  const [defaultRole, setDefaultRole] = useState(false);

  const [error, setError] = useState('');

  const isEditMode = !!role;
  const title = isEditMode ? 'Edit Role' : 'Add Role';

  useEffect(() => {
    if (role) {
      setName(role.name);
      setCode(role.code || '');
      setDescription(role.description || '');
      setColor(role.color || '#3B82F6');
      setDefaultRole(role.defaultRole);
    } else {
      resetForm();
    }
    setError('');
  }, [role, isOpen]);

  function resetForm() {
    setName('');
    setCode('');
    setDescription('');
    setColor('#3B82F6');
    setDefaultRole(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Role name is required');
      return;
    }

    try {
      await onSave({
        name: name.trim(),
        code: code.trim() || undefined,
        description: description.trim() || undefined,
        color: color || undefined,
        defaultRole,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save role');
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="md" closeOnOverlayClick={false}>
      <form onSubmit={handleSubmit} className={styles.form}>
        {error && <div className={styles.error}>{error}</div>}

        {/* Section 1: Basic Info */}
        <div className={styles.section}>
          <h4 className={styles.sectionTitle}>Basic Information</h4>
          <div className={styles.row}>
            <div className={styles.field}>
              <label htmlFor="name" className={styles.label}>
                Name <span className={styles.required}>*</span>
              </label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={styles.input}
                placeholder="Enter role name"
                autoFocus
              />
            </div>
            <div className={styles.fieldSmall}>
              <label htmlFor="color" className={styles.label}>
                Color
              </label>
              <input
                id="color"
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className={styles.colorInput}
              />
            </div>
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label htmlFor="code" className={styles.label}>
                Code
              </label>
              <input
                id="code"
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className={styles.input}
                placeholder="e.g., CASHIER"
              />
            </div>
          </div>

          <div className={styles.field}>
            <label htmlFor="description" className={styles.label}>
              Description
            </label>
            <input
              id="description"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={styles.input}
              placeholder="Enter description"
            />
          </div>

          <div className={styles.checkboxField}>
            <input
              id="defaultRole"
              type="checkbox"
              checked={defaultRole}
              onChange={(e) => setDefaultRole(e.target.checked)}
              className={styles.checkbox}
            />
            <label htmlFor="defaultRole" className={styles.checkboxLabel}>
              Set as default role for new staff
            </label>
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
