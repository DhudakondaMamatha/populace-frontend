import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSitesStore, useAuthStore, useToastStore } from '../../stores';
import { PageLoading } from '../../components/feedback/PageLoading';
import { ErrorMessage } from '../../components/feedback/ErrorMessage';
import { EmptyState } from '../../components/feedback/EmptyState';
import { Button } from '../../components/ui/Button';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { AdminOnly } from '../../components/permissions/AdminOnly';
import { FilterBar, FilterInput, FilterSelect, ClearFiltersButton } from '../../components/filters';
import { SiteFormModal } from './SiteFormModal';
import { Site, SiteCreateRequest } from '../../models/site.types';
import { isAdmin } from '../../utils/permissions';
import styles from './SitesPage.module.css';

const STATUS_OPTIONS = [
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
];

const DEFAULT_FILTERS = {
  status: 'active' as const,
  search: '',
};

export function SitesPage() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { sites, isLoading, error, filters, fetchSites, createSite, updateSite, deleteSite, setFilters, clearError } = useSitesStore();
  const { showSuccess, showError } = useToastStore();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [selectedSite, setSelectedSite] = useState<Site | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetchSites();
  }, [fetchSites]);

  const handleFilterChange = useCallback((key: string, value: string) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    fetchSites(newFilters);
  }, [filters, setFilters, fetchSites]);

  const handleClearFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
    fetchSites(DEFAULT_FILTERS);
  }, [setFilters, fetchSites]);

  const hasActiveFilters = filters.status !== 'active' || filters.search;

  function handleAddClick() {
    setSelectedSite(null);
    setIsFormOpen(true);
  }

  function handleEditClick(site: Site) {
    setSelectedSite(site);
    setIsFormOpen(true);
  }

  function handleDeactivateClick(site: Site) {
    setSelectedSite(site);
    setIsConfirmOpen(true);
  }

  async function handleSave(data: SiteCreateRequest) {
    setIsSaving(true);
    try {
      if (selectedSite) {
        await updateSite(selectedSite.id, data);
        showSuccess('Site updated successfully');
      } else {
        await createSite(data);
        showSuccess('Site created successfully');
      }
      setIsFormOpen(false);
      fetchSites();
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Failed to save site');
      throw err;
    } finally {
      setIsSaving(false);
    }
  }

  async function handleConfirmDeactivate() {
    if (!selectedSite) return;

    setIsSaving(true);
    try {
      await deleteSite(selectedSite.id);
      showSuccess('Site deactivated successfully');
      setIsConfirmOpen(false);
      fetchSites();
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Failed to deactivate site');
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading && sites.length === 0) return <PageLoading />;
  if (error) return <ErrorMessage message={error} onRetry={() => { clearError(); fetchSites(); }} />;

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>Sites</h1>
        <AdminOnly>
          <Button variant="primary" onClick={handleAddClick}>
            Add Site
          </Button>
        </AdminOnly>
      </div>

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

      {sites.length === 0 ? (
        <EmptyState message="No sites match your filters" />
      ) : (
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Name</th>
                <th>Address</th>
                <th>Status</th>
                <th>Hours</th>
                {isAdmin(user) && <th className={styles.actionsHeader}>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {sites.map((site) => (
                <tr key={site.id}>
                  <td>{site.name}</td>
                  <td>{site.address || '-'}</td>
                  <td>
                    <span className={site.active ? styles.active : styles.inactive}>
                      {site.active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    <button
                      className={styles.linkButton}
                      onClick={() => navigate(`/sites/${site.id}/operating-hours`)}
                    >
                      View
                    </button>
                  </td>
                  {isAdmin(user) && (
                    <td className={styles.actions}>
                      <button
                        className={styles.actionButton}
                        onClick={() => handleEditClick(site)}
                        title="Edit site"
                      >
                        <EditIcon />
                      </button>
                      {site.active && (
                        <button
                          className={`${styles.actionButton} ${styles.danger}`}
                          onClick={() => handleDeactivateClick(site)}
                          title="Deactivate site"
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

      <SiteFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSave={handleSave}
        site={selectedSite}
        isLoading={isSaving}
      />

      <ConfirmDialog
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={handleConfirmDeactivate}
        title="Deactivate Site"
        message={`Are you sure you want to deactivate "${selectedSite?.name}"? This may affect active shifts at this location.`}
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
