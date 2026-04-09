import { useEffect, useState, useCallback, useMemo } from 'react';
import { useStaffStore, useRolesStore, useSitesStore, useAuthStore, useToastStore, useOnboardingStore } from '../../stores';
import { PageLoading } from '../../components/feedback/PageLoading';
import { ErrorMessage } from '../../components/feedback/ErrorMessage';
import { EmptyState } from '../../components/feedback/EmptyState';
import { Button } from '../../components/ui/Button';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { AdminOnly } from '../../components/permissions/AdminOnly';
import { FilterBar, FilterInput, FilterSelect, ClearFiltersButton } from '../../components/filters';
import { StaffFormModal } from './StaffFormModal';
import { RoleAssignmentModal } from './RoleAssignmentModal';
import { SiteAssignmentModal } from './SiteAssignmentModal';
import { CompensationFormModal } from './CompensationFormModal';
import { StaffDetailPanel } from './StaffDetailPanel';
// CompetenceLevelModal removed - skill levels are now per-role in StaffDetailPanel
import { WorkRulesModal } from './WorkRulesModal';
import { BulkUploadModal } from './BulkUploadModal';
import { BreakRulesModal } from './BreakRulesModal';
import { Staff, UnifiedStaffCreateRequest, StaffUpdateRequest } from '../../models/staff.types';
import { staffApi } from '../../api/staff.api';
import { isAdmin } from '../../utils/permissions';
import styles from './StaffPage.module.css';

export type StaffPageMode = 'operational' | 'onboarding';

interface StaffPageProps {
  mode?: StaffPageMode;
  onStaffCountChange?: (count: number) => void;
}

const STATUS_OPTIONS = [
  { value: 'active', label: 'Active' },
  { value: 'on_leave', label: 'On Leave' },
  { value: 'terminated', label: 'Terminated' },
  { value: 'suspended', label: 'Suspended' },
];

const EMPLOYMENT_TYPE_OPTIONS = [
  { value: 'permanent', label: 'Permanent' },
  { value: 'contract', label: 'Contract' },
];

const DEFAULT_FILTERS = {
  status: 'active',
  employmentType: '',
  roleId: '',
  siteId: '',
  search: '',
};

export function StaffPage({ mode = 'operational', onStaffCountChange }: StaffPageProps = {}) {
  const { user } = useAuthStore();
  const { staff, isLoading, error, filters, fetchStaff, createStaff, updateStaff, terminateStaff, assignRoles, assignSites, setFilters, clearError } = useStaffStore();
  const { roles, fetchRoles } = useRolesStore();
  const { sites, fetchSites } = useSitesStore();
  const { showSuccess, showError } = useToastStore();
  const { refreshStatus } = useOnboardingStore();

  const isOnboarding = mode === 'onboarding';

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
  const [isSiteModalOpen, setIsSiteModalOpen] = useState(false);
  const [isCompensationModalOpen, setIsCompensationModalOpen] = useState(false);
  const [isWorkRulesModalOpen, setIsWorkRulesModalOpen] = useState(false);
  const [isBreakRulesModalOpen, setIsBreakRulesModalOpen] = useState(false);
  const [isBulkUploadModalOpen, setIsBulkUploadModalOpen] = useState(false);
  const [isDetailPanelOpen, setIsDetailPanelOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<Staff | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetchStaff();
    fetchRoles();
    fetchSites();
  }, [fetchStaff, fetchRoles, fetchSites]);

  // Notify parent of staff count changes (for onboarding completion logic)
  useEffect(() => {
    onStaffCountChange?.(staff.length);
  }, [staff.length, onStaffCountChange]);

  // Refresh onboarding status when staff changes in onboarding mode
  const refreshOnboardingIfNeeded = useCallback(() => {
    if (isOnboarding) {
      refreshStatus();
    }
  }, [isOnboarding, refreshStatus]);

  const roleOptions = useMemo(() =>
    roles.filter(r => r.active).map(r => ({ value: r.id.toString(), label: r.name })),
    [roles]
  );

  const siteOptions = useMemo(() =>
    sites.filter(s => s.active).map(s => ({ value: s.id.toString(), label: s.name })),
    [sites]
  );

  const handleFilterChange = useCallback((key: string, value: string) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    fetchStaff(newFilters);
  }, [filters, setFilters, fetchStaff]);

  const handleClearFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
    fetchStaff(DEFAULT_FILTERS);
  }, [setFilters, fetchStaff]);

  const hasActiveFilters =
    filters.status !== 'active' ||
    filters.employmentType ||
    filters.roleId ||
    filters.siteId ||
    filters.search;

  function handleAddClick() {
    setSelectedStaff(null);
    setIsFormOpen(true);
  }

  function handleEditClick(member: Staff) {
    setSelectedStaff(member);
    setIsFormOpen(true);
  }

  function handleRolesClick(member: Staff) {
    setSelectedStaff(member);
    setIsRoleModalOpen(true);
  }

  function handleSitesClick(member: Staff) {
    setSelectedStaff(member);
    setIsSiteModalOpen(true);
  }

  function handleCompensationClick(member: Staff) {
    setSelectedStaff(member);
    setIsCompensationModalOpen(true);
  }

  function handleCompensationSave() {
    showSuccess('Compensation saved successfully');
    fetchStaff();
  }

  function handleViewDetails(member: Staff) {
    setSelectedStaff(member);
    setIsDetailPanelOpen(true);
  }

  function handleWorkRulesSave() {
    if (isDetailPanelOpen && selectedStaff) {
      staffApi.getById(selectedStaff.id).then((updated) => {
        setSelectedStaff(updated);
      });
    }
  }

  function handleBreakRulesSave() {
    showSuccess('Break rules saved successfully');
  }

  function handleTerminateClick(member: Staff) {
    setSelectedStaff(member);
    setIsConfirmOpen(true);
  }

  async function handleSave(data: UnifiedStaffCreateRequest | StaffUpdateRequest) {
    setIsSaving(true);
    try {
      if (selectedStaff) {
        await updateStaff(selectedStaff.id, data as StaffUpdateRequest);
        showSuccess('Staff member updated successfully');
      } else {
        await createStaff(data as UnifiedStaffCreateRequest);
        showSuccess('Staff member created successfully');
      }
      setIsFormOpen(false);
      fetchStaff();
      refreshOnboardingIfNeeded();
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Failed to save staff member');
      throw err;
    } finally {
      setIsSaving(false);
    }
  }

  async function handleSaveRoles(roleIds: number[]) {
    if (!selectedStaff) return;

    setIsSaving(true);
    try {
      await assignRoles(selectedStaff.id, roleIds);
      showSuccess('Roles assigned successfully');
      setIsRoleModalOpen(false);
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Failed to assign roles');
      throw err;
    } finally {
      setIsSaving(false);
    }
  }

  async function handleSaveSites(siteIds: number[]) {
    if (!selectedStaff) return;

    setIsSaving(true);
    try {
      await assignSites(selectedStaff.id, siteIds);
      showSuccess('Sites assigned successfully');
      setIsSiteModalOpen(false);
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Failed to assign sites');
      throw err;
    } finally {
      setIsSaving(false);
    }
  }

  async function handleConfirmTerminate() {
    if (!selectedStaff) return;

    setIsSaving(true);
    try {
      await terminateStaff(selectedStaff.id);
      showSuccess('Staff member terminated successfully');
      setIsConfirmOpen(false);
      fetchStaff();
      refreshOnboardingIfNeeded();
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Failed to terminate staff member');
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading && staff.length === 0) return <PageLoading />;
  if (error) return <ErrorMessage message={error} onRetry={() => { clearError(); fetchStaff(); }} />;

  return (
    <div className={isOnboarding ? styles.embedded : styles.page}>
      {!isOnboarding && (
        <div className={styles.header}>
          <h1 className={styles.title}>Staff</h1>
          <AdminOnly>
            <div className={styles.headerActions}>
              <Button variant="secondary" onClick={() => setIsBulkUploadModalOpen(true)}>
                Bulk Upload
              </Button>
              <Button variant="primary" onClick={handleAddClick}>
                Add Staff Member
              </Button>
            </div>
          </AdminOnly>
        </div>
      )}
      {isOnboarding && (
        <AdminOnly>
          <div className={styles.onboardingActions}>
            <Button variant="secondary" onClick={() => setIsBulkUploadModalOpen(true)}>
              Bulk Upload
            </Button>
            <Button variant="primary" onClick={handleAddClick}>
              Add Staff Member
            </Button>
          </div>
        </AdminOnly>
      )}

      <FilterBar>
        <FilterSelect
          label="Status"
          value={filters.status || ''}
          onChange={(value) => handleFilterChange('status', value)}
          options={STATUS_OPTIONS}
          placeholder="All"
        />
        <FilterSelect
          label="Type"
          value={filters.employmentType || ''}
          onChange={(value) => handleFilterChange('employmentType', value)}
          options={EMPLOYMENT_TYPE_OPTIONS}
          placeholder="All types"
        />
        <FilterSelect
          label="Role"
          value={filters.roleId || ''}
          onChange={(value) => handleFilterChange('roleId', value)}
          options={roleOptions}
          placeholder="All roles"
        />
        <FilterSelect
          label="Site"
          value={filters.siteId || ''}
          onChange={(value) => handleFilterChange('siteId', value)}
          options={siteOptions}
          placeholder="All sites"
        />
        <FilterInput
          label="Search"
          value={filters.search || ''}
          onChange={(value) => handleFilterChange('search', value)}
          placeholder="Name or code..."
        />
        <ClearFiltersButton onClick={handleClearFilters} disabled={!hasActiveFilters} />
      </FilterBar>

      {staff.length === 0 ? (
        <EmptyState message="No staff members match your filters" />
      ) : (
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Name</th>
                <th>Code</th>
                <th>Type</th>
                <th>Roles</th>
                <th>Status</th>
                {isAdmin(user) && <th className={styles.actionsHeader}>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {staff.map((member) => (
                <tr key={member.id} className={styles.clickableRow} onClick={() => handleViewDetails(member)}>
                  <td>{member.firstName} {member.lastName}</td>
                  <td>{member.employeeCode || '-'}</td>
                  <td>{formatText(member.employmentType)}</td>
                  <td>
                    <div className={styles.tagList}>
                      {member.roles.length > 0 ? (
                        member.roles.map((role) => (
                          <span key={role.id} className={styles.tag}>{role.name}</span>
                        ))
                      ) : (
                        '-'
                      )}
                    </div>
                  </td>
                  <td>
                    <span className={getStatusClass(member.employmentStatus, styles)}>
                      {formatText(member.employmentStatus)}
                    </span>
                  </td>
                  {isAdmin(user) && (
                    <td className={styles.actions} onClick={(e) => e.stopPropagation()}>
                      <button
                        className={styles.actionButton}
                        onClick={() => handleEditClick(member)}
                        title="Edit staff member"
                      >
                        <EditIcon />
                      </button>
                      <button
                        className={styles.actionButton}
                        onClick={() => handleRolesClick(member)}
                        title="Assign roles"
                      >
                        <RolesIcon />
                      </button>
                      <button
                        className={styles.actionButton}
                        onClick={() => handleSitesClick(member)}
                        title="Assign sites"
                      >
                        <SitesIcon />
                      </button>
                      <button
                        className={styles.actionButton}
                        onClick={() => handleCompensationClick(member)}
                        title="Manage compensation"
                      >
                        <CompensationIcon />
                      </button>
                      {member.employmentStatus === 'active' && (
                        <button
                          className={`${styles.actionButton} ${styles.danger}`}
                          onClick={() => handleTerminateClick(member)}
                          title="Terminate staff member"
                        >
                          <TerminateIcon />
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

      <StaffFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSave={handleSave}
        staff={selectedStaff}
        isLoading={isSaving}
      />

      <RoleAssignmentModal
        isOpen={isRoleModalOpen}
        onClose={() => setIsRoleModalOpen(false)}
        onSave={handleSaveRoles}
        staff={selectedStaff}
        isLoading={isSaving}
      />

      <SiteAssignmentModal
        isOpen={isSiteModalOpen}
        onClose={() => setIsSiteModalOpen(false)}
        onSave={handleSaveSites}
        staff={selectedStaff}
        isLoading={isSaving}
      />

      <CompensationFormModal
        isOpen={isCompensationModalOpen}
        onClose={() => setIsCompensationModalOpen(false)}
        onSave={handleCompensationSave}
        staff={selectedStaff}
      />

      <WorkRulesModal
        isOpen={isWorkRulesModalOpen}
        onClose={() => setIsWorkRulesModalOpen(false)}
        onSave={handleWorkRulesSave}
        staff={selectedStaff}
      />

      {selectedStaff && (
        <BreakRulesModal
          isOpen={isBreakRulesModalOpen}
          onClose={() => setIsBreakRulesModalOpen(false)}
          staffId={selectedStaff.id}
          staffName={`${selectedStaff.firstName} ${selectedStaff.lastName}`}
          onSave={handleBreakRulesSave}
        />
      )}

      <BulkUploadModal
        isOpen={isBulkUploadModalOpen}
        onClose={() => setIsBulkUploadModalOpen(false)}
        onSuccess={() => {
          fetchStaff();
          refreshOnboardingIfNeeded();
        }}
      />

      {selectedStaff && (
        <StaffDetailPanel
          staff={selectedStaff}
          isOpen={isDetailPanelOpen}
          onClose={() => setIsDetailPanelOpen(false)}
          onEditCompensation={() => {
            setIsDetailPanelOpen(false);
            setIsCompensationModalOpen(true);
          }}
          onEditWorkRules={() => {
            setIsDetailPanelOpen(false);
            setIsWorkRulesModalOpen(true);
          }}
          onEditBreakRules={() => {
            setIsDetailPanelOpen(false);
            setIsBreakRulesModalOpen(true);
          }}
        />
      )}

      <ConfirmDialog
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={handleConfirmTerminate}
        title="Terminate Staff Member"
        message={`Are you sure you want to terminate "${selectedStaff?.firstName} ${selectedStaff?.lastName}"? This action cannot be undone.`}
        confirmText="Terminate"
        type="danger"
        isLoading={isSaving}
      />
    </div>
  );
}

function formatText(text: string): string {
  return text.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
}

function getStatusClass(status: string, styles: Record<string, string>): string {
  if (status === 'active') return styles.active;
  if (status === 'on_leave') return styles.onLeave;
  return styles.inactive;
}

function EditIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  );
}

function RolesIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 00-3-3.87" />
      <path d="M16 3.13a4 4 0 010 7.75" />
    </svg>
  );
}

function SitesIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

function TerminateIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10" />
      <line x1="15" y1="9" x2="9" y2="15" />
      <line x1="9" y1="9" x2="15" y2="15" />
    </svg>
  );
}

function CompensationIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="12" y1="1" x2="12" y2="23" />
      <path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" />
    </svg>
  );
}
