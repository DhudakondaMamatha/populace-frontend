import { useEffect, useState } from 'react';
import { useRoleComboStore, useRolesStore, useAuthStore, useToastStore } from '../../stores';
import { PageLoading } from '../../components/feedback/PageLoading';
import { ErrorMessage } from '../../components/feedback/ErrorMessage';
import { EmptyState } from '../../components/feedback/EmptyState';
import { Button } from '../../components/ui/Button';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { AdminOnly } from '../../components/permissions/AdminOnly';
import { RoleComboFormModal } from './RoleComboFormModal';
import { RoleCombo, RoleComboCreateRequest } from '../../models/roleCombo.types';
import { isAdmin } from '../../utils/permissions';
import styles from './RolesPage.module.css';

export function RoleComboList() {
  const { user } = useAuthStore();
  const { combos, isLoading, error, fetchCombos, createCombo, updateCombo, deleteCombo, clearError } = useRoleComboStore();
  const { fetchRoles } = useRolesStore();
  const { showSuccess, showError } = useToastStore();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [selectedCombo, setSelectedCombo] = useState<RoleCombo | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetchCombos();
    fetchRoles({ status: 'active' });
  }, [fetchCombos, fetchRoles]);

  function handleAddClick() {
    setSelectedCombo(null);
    setIsFormOpen(true);
  }

  function handleEditClick(combo: RoleCombo) {
    setSelectedCombo(combo);
    setIsFormOpen(true);
  }

  function handleDeactivateClick(combo: RoleCombo) {
    setSelectedCombo(combo);
    setIsConfirmOpen(true);
  }

  async function handleSave(data: RoleComboCreateRequest) {
    setIsSaving(true);
    try {
      if (selectedCombo) {
        await updateCombo(selectedCombo.id, data);
        showSuccess('Role combo updated successfully');
      } else {
        await createCombo(data);
        showSuccess('Role combo created successfully');
      }
      setIsFormOpen(false);
      fetchCombos();
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Failed to save role combo');
      throw err;
    } finally {
      setIsSaving(false);
    }
  }

  async function handleConfirmDeactivate() {
    if (!selectedCombo) return;
    setIsSaving(true);
    try {
      await deleteCombo(selectedCombo.id);
      showSuccess('Role combo deactivated successfully');
      setIsConfirmOpen(false);
      fetchCombos();
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Failed to deactivate role combo');
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading && combos.length === 0) return <PageLoading />;
  if (error) return <ErrorMessage message={error} onRetry={() => { clearError(); fetchCombos(); }} />;

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
        <AdminOnly>
          <Button variant="primary" onClick={handleAddClick}>
            Add Combo
          </Button>
        </AdminOnly>
      </div>

      {combos.length === 0 ? (
        <EmptyState message="No role combos yet. Create one to combine multiple roles." />
      ) : (
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Name</th>
                <th>Roles</th>
                <th>Status</th>
                {isAdmin(user) && <th className={styles.actionsHeader}>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {combos.map((combo) => (
                <tr key={combo.id}>
                  <td>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      {combo.color && (
                        <span
                          style={{
                            width: 12,
                            height: 12,
                            borderRadius: '50%',
                            backgroundColor: combo.color,
                            display: 'inline-block',
                            flexShrink: 0,
                          }}
                        />
                      )}
                      {combo.name}
                    </span>
                  </td>
                  <td>
                    <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {combo.roles.map((r) => (
                        <span
                          key={r.roleId}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                            padding: '2px 8px',
                            borderRadius: 12,
                            fontSize: '0.8rem',
                            background: r.roleColor ? `${r.roleColor}20` : '#f3f4f6',
                            color: r.roleColor || '#6b7280',
                            border: `1px solid ${r.roleColor || '#e5e7eb'}`,
                          }}
                        >
                          {r.roleName}
                        </span>
                      ))}
                    </span>
                  </td>
                  <td>
                    <span className={combo.active ? styles.active : styles.inactive}>
                      {combo.active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  {isAdmin(user) && (
                    <td className={styles.actions}>
                      <button
                        className={styles.actionButton}
                        onClick={() => handleEditClick(combo)}
                        title="Edit combo"
                      >
                        <EditIcon />
                      </button>
                      {combo.active && (
                        <button
                          className={`${styles.actionButton} ${styles.danger}`}
                          onClick={() => handleDeactivateClick(combo)}
                          title="Deactivate combo"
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

      <RoleComboFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSave={handleSave}
        combo={selectedCombo}
        isLoading={isSaving}
      />

      <ConfirmDialog
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={handleConfirmDeactivate}
        title="Deactivate Role Combo"
        message={`Are you sure you want to deactivate "${selectedCombo?.name}"? Template shifts using this combo will need updating.`}
        confirmText="Deactivate"
        type="danger"
        isLoading={isSaving}
      />
    </>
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
