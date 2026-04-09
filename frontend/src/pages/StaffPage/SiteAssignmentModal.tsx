import { useState, useEffect } from 'react';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { useSitesStore } from '../../stores';
import { Staff } from '../../models/staff.types';
import styles from './AssignmentModal.module.css';

interface SiteAssignmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (siteIds: number[]) => Promise<void>;
  staff: Staff | null;
  isLoading?: boolean;
}

export function SiteAssignmentModal({
  isOpen,
  onClose,
  onSave,
  staff,
  isLoading = false,
}: SiteAssignmentModalProps) {
  const { sites, fetchSites } = useSitesStore();
  const [selectedSiteIds, setSelectedSiteIds] = useState<number[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      fetchSites();
    }
  }, [isOpen, fetchSites]);

  useEffect(() => {
    if (staff && sites.length > 0) {
      // Get site IDs directly from staff (sites now contain id + name)
      const staffSiteIds = staff.sites.map((s) => s.id);
      setSelectedSiteIds(staffSiteIds);
    } else {
      setSelectedSiteIds([]);
    }
    setError('');
  }, [staff, sites, isOpen]);

  function handleToggleSite(siteId: number) {
    setSelectedSiteIds((prev) =>
      prev.includes(siteId)
        ? prev.filter((id) => id !== siteId)
        : [...prev, siteId]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    try {
      await onSave(selectedSiteIds);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to assign sites');
    }
  }

  const activeSites = sites.filter((s) => s.active);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Assign Sites - ${staff?.firstName} ${staff?.lastName}`}
      size="md"
    >
      <form onSubmit={handleSubmit} className={styles.form}>
        {error && <div className={styles.error}>{error}</div>}

        <p className={styles.description}>
          Select the sites where this staff member can work.
        </p>

        <div className={styles.checkboxList}>
          {activeSites.length === 0 ? (
            <p className={styles.empty}>No active sites available</p>
          ) : (
            activeSites.map((site) => (
              <label key={site.id} className={styles.checkboxItem}>
                <input
                  type="checkbox"
                  checked={selectedSiteIds.includes(site.id)}
                  onChange={() => handleToggleSite(site.id)}
                  className={styles.checkbox}
                />
                <div className={styles.checkboxContent}>
                  <span className={styles.checkboxLabel}>{site.name}</span>
                  {site.address && (
                    <span className={styles.checkboxDescription}>
                      {site.address}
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
