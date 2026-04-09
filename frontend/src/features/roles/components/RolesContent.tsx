import { useEffect, useState } from 'react';
import { useRolesStore, useAuthStore, useToastStore } from '../../../stores';
import { PageLoading } from '../../../components/feedback/PageLoading';
import { ErrorMessage } from '../../../components/feedback/ErrorMessage';
import { EmptyState } from '../../../components/feedback/EmptyState';
import { Button } from '../../../components/ui/Button';
import { ConfirmDialog } from '../../../components/ui/ConfirmDialog';
import { AdminOnly } from '../../../components/permissions/AdminOnly';
import { RoleFormModal } from '../../../pages/RolesPage/RoleFormModal';
import { Role, RoleCreateRequest } from '../../../models/role.types';
import { isAdmin } from '../../../utils/permissions';
import styles from './RolesContent.module.css';

interface RolesContentProps {
  onRoleCountChange?: (count: number) => void;
}

export function RolesContent({ onRoleCountChange }: RolesContentProps) {
  const { user } = useAuthStore();
  const { roles, isLoading, error, fetchRoles, createRole, updateRole, deleteRole, clearError } = useRolesStore();
  const { showSuccess, showError } = useToastStore();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetchRoles();
  }, [fetchRoles]);

  useEffect(() => {
    onRoleCountChange?.(roles.length);
  }, [roles.length, onRoleCountChange]);

  function handleAddClick() {
    setSelectedRole(null);
    setIsFormOpen(true);
  }

  function handleEditClick(role: Role) {
    setSelectedRole(role);
    setIsFormOpen(true);
  }

  function handleDeactivateClick(role: Role) {
    setSelectedRole(role);
    setIsConfirmOpen(true);
  }

  async function handleSave(data: RoleCreateRequest) {
    setIsSaving(true);
    try {
      if (selectedRole) {
        await updateRole(selectedRole.id, data);
        showSuccess('Role updated successfully');
      } else {
        await createRole(data);
        showSuccess('Role created successfully');
      }
      setIsFormOpen(false);
      fetchRoles();
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Failed to save role');
      throw err;
    } finally {
      setIsSaving(false);
    }
  }

  async function handleConfirmDeactivate() {
    if (!selectedRole) return;

    setIsSaving(true);
    try {
      await deleteRole(selectedRole.id);
      showSuccess('Role deactivated successfully');
      setIsConfirmOpen(false);
      fetchRoles();
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Failed to deactivate role');
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading && roles.length === 0) return <PageLoading />;
  if (error) return <ErrorMessage message={error} onRetry={() => { clearError(); fetchRoles(); }} />;

  return (
    <div className={styles.content}>
      <div className={styles.toolbar}>
        <AdminOnly>
          <Button variant="primary" onClick={handleAddClick}>
            Add Role
          </Button>
        </AdminOnly>
      </div>

      {roles.length === 0 ? (
        <EmptyState message="No roles yet. Add your first role to continue." />
      ) : (
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Name</th>
                <th>Description</th>
                <th>Status</th>
                {isAdmin(user) && <th className={styles.actionsHeader}>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {roles.map((role) => (
                <tr key={role.id}>
                  <td>{role.name}</td>
                  <td>{role.description || '-'}</td>
                  <td>
                    <span className={role.active ? styles.active : styles.inactive}>
                      {role.active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  {isAdmin(user) && (
                    <td className={styles.actions}>
                      <button
                        className={styles.actionButton}
                        onClick={() => handleEditClick(role)}
                        title="Edit role"
                      >
                        <EditIcon />
                      </button>
                      {role.active && (
                        <button
                          className={`${styles.actionButton} ${styles.danger}`}
                          onClick={() => handleDeactivateClick(role)}
                          title="Deactivate role"
                        >
                          <DeactivateIcon />
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <RoleFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSave={handleSave}
        role={selectedRole}
        isLoading={isSaving}
      />

      <ConfirmDialog
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={handleConfirmDeactivate}
        title="Deactivate Role"
        message={`Are you sure you want to deactivate "${selectedRole?.name}"?`}
        confirmText="Deactivate"
        type="danger"
        isLoading={isSaving}
      />
    </div>
  );
}

function EditIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  );
}

function DeactivateIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10" />
      <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
    </svg>
  );
}
