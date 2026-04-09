import { useEffect, useState, useCallback } from 'react';
import { useRolesStore, useAuthStore, useToastStore } from '../../stores';
import { PageLoading } from '../../components/feedback/PageLoading';
import { ErrorMessage } from '../../components/feedback/ErrorMessage';
import { EmptyState } from '../../components/feedback/EmptyState';
import { Button } from '../../components/ui/Button';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { AdminOnly } from '../../components/permissions/AdminOnly';
import { FilterBar, FilterInput, FilterSelect, ClearFiltersButton } from '../../components/filters';
import { RoleFormModal } from './RoleFormModal';
import { RoleComboList } from './RoleComboList';
import { Role, RoleCreateRequest } from '../../models/role.types';
import { isAdmin } from '../../utils/permissions';
import styles from './RolesPage.module.css';

const STATUS_OPTIONS = [
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
];

const DEFAULT_FILTERS = {
  status: 'active' as const,
  search: '',
};

type TabType = 'roles' | 'combos';

export function RolesPage() {
  const { user } = useAuthStore();
  const { roles, isLoading, error, filters, fetchRoles, createRole, updateRole, deleteRole, setFilters, clearError } = useRolesStore();
  const { showSuccess, showError } = useToastStore();

  const [activeTab, setActiveTab] = useState<TabType>('roles');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetchRoles();
  }, [fetchRoles]);

  const handleFilterChange = useCallback((key: string, value: string) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    fetchRoles(newFilters);
  }, [filters, setFilters, fetchRoles]);

  const handleClearFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
    fetchRoles(DEFAULT_FILTERS);
  }, [setFilters, fetchRoles]);

  const hasActiveFilters = filters.status !== 'active' || filters.search;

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
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>Roles</h1>
        {activeTab === 'roles' && (
          <AdminOnly>
            <Button variant="primary" onClick={handleAddClick}>
              Add Role
            </Button>
          </AdminOnly>
        )}
      </div>

      <div className={styles.tabBar}>
        <button
          className={`${styles.tab} ${activeTab === 'roles' ? styles.tabActive : ''}`}
          onClick={() => setActiveTab('roles')}
        >
          Roles
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'combos' ? styles.tabActive : ''}`}
          onClick={() => setActiveTab('combos')}
        >
          Role Combos
        </button>
      </div>

      {activeTab === 'combos' ? (
        <RoleComboList />
      ) : (
        <>
          <FilterBar>
            <FilterSelect
              label="Status"
              value={filters.status || ''}
              onChange={(value) => handleFilterChange('status', value)}
              options={STATUS_OPTIONS}
              placeholder="All"
            />
            <FilterInput
              label="Search"
              value={filters.search || ''}
              onChange={(value) => handleFilterChange('search', value)}
              placeholder="Search by name..."
            />
            <ClearFiltersButton onClick={handleClearFilters} disabled={!hasActiveFilters} />
          </FilterBar>

          {roles.length === 0 ? (
            <EmptyState message="No roles match your filters" />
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
            message={`Are you sure you want to deactivate "${selectedRole?.name}"? Staff members with this role may need reassignment.`}
            confirmText="Deactivate"
            type="danger"
            isLoading={isSaving}
          />
        </>
      )}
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
