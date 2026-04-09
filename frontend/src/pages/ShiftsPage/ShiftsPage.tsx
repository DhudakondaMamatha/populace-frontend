import { useEffect, useState, useCallback, useMemo } from 'react';
import { useShiftsStore, useRolesStore, useSitesStore, useAuthStore, useToastStore, getDefaultShiftFilters } from '../../stores';
import { PageLoading } from '../../components/feedback/PageLoading';
import { ErrorMessage } from '../../components/feedback/ErrorMessage';
import { EmptyState } from '../../components/feedback/EmptyState';
import { Button } from '../../components/ui/Button';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { AdminOnly } from '../../components/permissions/AdminOnly';
import { FilterBar, FilterSelect, FilterDateRange, ClearFiltersButton } from '../../components/filters';
import { ShiftFormModal } from './ShiftFormModal';
import { ShiftDetailModal } from './ShiftDetailModal';
import { ShiftTemplateGrid } from '../../features/shifts/components/ShiftTemplateGrid';
import { Shift } from '../../models/shift.types';
import { isAdmin } from '../../utils/permissions';
import styles from './ShiftsPage.module.css';

type ShiftsView = 'list' | 'template';
type SortColumn = 'shiftDate' | 'siteName' | 'roleName' | 'startTime' | 'breakDurationMinutes' | 'staff' | 'status';
type SortDirection = 'asc' | 'desc';

const STATUS_OPTIONS = [
  { value: 'open', label: 'Open' },
  { value: 'partially_filled', label: 'Partially Filled' },
  { value: 'filled', label: 'Filled' },
  { value: 'cancelled', label: 'Cancelled' },
];

const CANCELLED_OPTIONS = [
  { value: 'true', label: 'Hide Cancelled' },
  { value: 'false', label: 'Show Cancelled' },
];

export function ShiftsPage() {
  const { user } = useAuthStore();
  const { shifts, isLoading, error, filters, fetchShifts, cancelShift, duplicateShift, setFilters, clearError } = useShiftsStore();
  const { roles, fetchRoles } = useRolesStore();
  const { sites, fetchSites } = useSitesStore();
  const { showSuccess, showError } = useToastStore();

  const [activeView, setActiveView] = useState<ShiftsView>('list');
  const [sortColumn, setSortColumn] = useState<SortColumn>('shiftDate');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [selectedShift, setSelectedShift] = useState<Shift | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetchShifts();
    fetchRoles();
    fetchSites();
  }, [fetchShifts, fetchRoles, fetchSites]);

  const roleOptions = useMemo(() =>
    roles.filter(r => r.active).map(r => ({ value: r.id.toString(), label: r.name })),
    [roles]
  );

  const siteOptions = useMemo(() =>
    sites.filter(s => s.active).map(s => ({ value: s.id.toString(), label: s.name })),
    [sites]
  );

  const sortedShifts = useMemo(() => {
    const sorted = [...shifts].sort((a, b) => {
      let cmp = 0;
      switch (sortColumn) {
        case 'shiftDate': cmp = a.shiftDate.localeCompare(b.shiftDate); break;
        case 'siteName': cmp = a.siteName.localeCompare(b.siteName); break;
        case 'roleName': cmp = a.roleName.localeCompare(b.roleName); break;
        case 'startTime': cmp = a.startTime.localeCompare(b.startTime); break;
        case 'breakDurationMinutes': cmp = a.breakDurationMinutes - b.breakDurationMinutes; break;
        case 'staff': cmp = (a.staffAllocated / Math.max(a.staffRequired, 1)) - (b.staffAllocated / Math.max(b.staffRequired, 1)); break;
        case 'status': cmp = a.status.localeCompare(b.status); break;
      }
      return sortDirection === 'asc' ? cmp : -cmp;
    });
    return sorted;
  }, [shifts, sortColumn, sortDirection]);

  const handleSort = useCallback((column: SortColumn) => {
    if (sortColumn === column) {
      setSortDirection(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(column);
      setSortDirection('asc');
    }
  }, [sortColumn]);

  const handleFilterChange = useCallback((key: string, value: string | boolean) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    fetchShifts(newFilters);
  }, [filters, setFilters, fetchShifts]);

  const handleClearFilters = useCallback(() => {
    const defaultFilters = getDefaultShiftFilters();
    setFilters(defaultFilters);
    fetchShifts(defaultFilters);
  }, [setFilters, fetchShifts]);

  const defaultFilters = getDefaultShiftFilters();
  const hasActiveFilters =
    filters.startDate !== defaultFilters.startDate ||
    filters.endDate !== defaultFilters.endDate ||
    filters.siteId ||
    filters.roleId ||
    filters.status ||
    filters.excludeCancelled !== true;

  function handleAddClick() {
    setSelectedShift(null);
    setIsFormOpen(true);
  }

  function handleEditClick(shift: Shift) {
    setSelectedShift(shift);
    setIsFormOpen(true);
  }

  function handleViewClick(shift: Shift) {
    setSelectedShift(shift);
    setIsDetailOpen(true);
  }

  function handleCancelClick(shift: Shift) {
    setSelectedShift(shift);
    setIsConfirmOpen(true);
  }

  async function handleDuplicateClick(shift: Shift) {
    setIsSaving(true);
    try {
      await duplicateShift(shift);
      showSuccess('Shift duplicated successfully');
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Failed to duplicate shift');
    } finally {
      setIsSaving(false);
    }
  }

  function handleSaveComplete() {
    setIsFormOpen(false);
    fetchShifts();
  }

  async function handleConfirmCancel() {
    if (!selectedShift) return;

    setIsSaving(true);
    try {
      await cancelShift(selectedShift.id);
      showSuccess('Shift cancelled successfully');
      setIsConfirmOpen(false);
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Failed to cancel shift');
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading && shifts.length === 0) return <PageLoading />;
  if (error) return <ErrorMessage message={error} onRetry={() => { clearError(); fetchShifts(); }} />;

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>Shifts</h1>
        <div className={styles.headerRight}>
          <div className={styles.viewTabs}>
            <button
              className={`${styles.viewTab} ${activeView === 'list' ? styles.viewTabActive : ''}`}
              onClick={() => setActiveView('list')}
            >
              Shifts List
            </button>
            <button
              className={`${styles.viewTab} ${activeView === 'template' ? styles.viewTabActive : ''}`}
              onClick={() => setActiveView('template')}
            >
              Weekly Template
            </button>
          </div>
          {activeView === 'list' && (
            <AdminOnly>
              <Button variant="primary" onClick={handleAddClick}>
                Add Shift
              </Button>
            </AdminOnly>
          )}
        </div>
      </div>

      {activeView === 'template' ? (
        <ShiftTemplateGrid />
      ) : (
      <>
      <FilterBar>
        <FilterDateRange
          labelFrom="From"
          labelTo="To"
          fromValue={filters.startDate}
          toValue={filters.endDate}
          onFromChange={(value) => handleFilterChange('startDate', value)}
          onToChange={(value) => handleFilterChange('endDate', value)}
        />
        <FilterSelect
          label="Site"
          value={filters.siteId || ''}
          onChange={(value) => handleFilterChange('siteId', value)}
          options={siteOptions}
          placeholder="All sites"
        />
        <FilterSelect
          label="Role"
          value={filters.roleId || ''}
          onChange={(value) => handleFilterChange('roleId', value)}
          options={roleOptions}
          placeholder="All roles"
        />
        <FilterSelect
          label="Status"
          value={filters.status || ''}
          onChange={(value) => handleFilterChange('status', value)}
          options={STATUS_OPTIONS}
          placeholder="All"
        />
        <FilterSelect
          label="Cancelled"
          value={filters.excludeCancelled ? 'true' : 'false'}
          onChange={(value) => handleFilterChange('excludeCancelled', value === 'true')}
          options={CANCELLED_OPTIONS}
        />
        <ClearFiltersButton onClick={handleClearFilters} disabled={!hasActiveFilters} />
      </FilterBar>

      {isAdmin(user) && (
        <BulkUpdateBar
          defaultStartDate={filters.startDate}
          defaultEndDate={filters.endDate}
          onApplied={() => fetchShifts()}
        />
      )}

      {shifts.length === 0 ? (
        <EmptyState message="No shifts match your filters" />
      ) : (
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th className={styles.sortable} onClick={() => handleSort('shiftDate')}>
                  Date <SortIndicator column="shiftDate" active={sortColumn} direction={sortDirection} />
                </th>
                <th className={styles.sortable} onClick={() => handleSort('siteName')}>
                  Site <SortIndicator column="siteName" active={sortColumn} direction={sortDirection} />
                </th>
                <th className={styles.sortable} onClick={() => handleSort('roleName')}>
                  Role <SortIndicator column="roleName" active={sortColumn} direction={sortDirection} />
                </th>
                <th className={styles.sortable} onClick={() => handleSort('startTime')}>
                  Time <SortIndicator column="startTime" active={sortColumn} direction={sortDirection} />
                </th>
                <th className={styles.sortable} onClick={() => handleSort('breakDurationMinutes')}>
                  Break <SortIndicator column="breakDurationMinutes" active={sortColumn} direction={sortDirection} />
                </th>
                <th className={styles.sortable} onClick={() => handleSort('staff')}>
                  Staff <SortIndicator column="staff" active={sortColumn} direction={sortDirection} />
                </th>
                <th className={styles.sortable} onClick={() => handleSort('status')}>
                  Status <SortIndicator column="status" active={sortColumn} direction={sortDirection} />
                </th>
                <th className={styles.actionsHeader}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {sortedShifts.map((shift) => (
                <tr key={shift.id} className={shift.status === 'cancelled' ? styles.cancelledRow : ''}>
                  <td>{shift.shiftDate}</td>
                  <td>{shift.siteName}</td>
                  <td>{shift.roleName}</td>
                  <td>{shift.startTime} - {shift.endTime}</td>
                  <td>{shift.breakDurationMinutes}m</td>
                  <td>{shift.staffAllocated}/{shift.staffRequired}</td>
                  <td>
                    <span className={getStatusClass(shift.status, styles)}>
                      {formatStatus(shift.status)}
                    </span>
                  </td>
                  <td className={styles.actions}>
                      <button
                        className={styles.actionButton}
                        onClick={() => handleViewClick(shift)}
                        title="View time blocks"
                      >
                        <ViewIcon />
                      </button>
                      {isAdmin(user) && shift.status !== 'cancelled' && (
                        <>
                          <button
                            className={styles.actionButton}
                            onClick={() => handleEditClick(shift)}
                            title="Edit shift"
                          >
                            <EditIcon />
                          </button>
                          <button
                            className={styles.actionButton}
                            onClick={() => handleDuplicateClick(shift)}
                            title="Duplicate shift"
                            disabled={isSaving}
                          >
                            <DuplicateIcon />
                          </button>
                          <button
                            className={`${styles.actionButton} ${styles.danger}`}
                            onClick={() => handleCancelClick(shift)}
                            title="Cancel shift"
                          >
                            <CancelIcon />
                          </button>
                        </>
                      )}
                    </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ShiftFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSaveComplete={handleSaveComplete}
        shift={selectedShift}
      />

      <ConfirmDialog
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={handleConfirmCancel}
        title="Cancel Shift"
        message={`Are you sure you want to cancel this shift at ${selectedShift?.siteName} on ${selectedShift?.shiftDate}? Any allocated staff will be unassigned.`}
        confirmText="Cancel Shift"
        type="danger"
        isLoading={isSaving}
      />

      <ShiftDetailModal
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        shift={selectedShift}
      />
      </>
      )}
    </div>
  );
}

interface BulkUpdateBarProps {
  defaultStartDate: string;
  defaultEndDate: string;
  onApplied: () => void;
}

function BulkUpdateBar({ defaultStartDate, defaultEndDate, onApplied }: BulkUpdateBarProps) {
  const { bulkUpdateShifts } = useShiftsStore();
  const { showSuccess, showError } = useToastStore();
  const [startDate, setStartDate] = useState(defaultStartDate);
  const [endDate, setEndDate] = useState(defaultEndDate);
  const [breakMinutes, setBreakMinutes] = useState('');
  const [staffRequired, setStaffRequired] = useState('');
  const [isApplying, setIsApplying] = useState(false);

  useEffect(() => { setStartDate(defaultStartDate); }, [defaultStartDate]);
  useEffect(() => { setEndDate(defaultEndDate); }, [defaultEndDate]);

  const canApply = startDate && endDate && (breakMinutes !== '' || staffRequired !== '');

  const handleApply = async () => {
    if (!canApply || isApplying) return;
    setIsApplying(true);
    try {
      const result = await bulkUpdateShifts({
        startDate,
        endDate,
        breakDurationMinutes: breakMinutes !== '' ? parseInt(breakMinutes) : undefined,
        staffRequired: staffRequired !== '' ? parseInt(staffRequired) : undefined,
      });
      showSuccess(`Updated ${result.updatedCount} shift${result.updatedCount !== 1 ? 's' : ''}`);
      onApplied();
    } catch {
      showError('Bulk update failed');
    } finally {
      setIsApplying(false);
    }
  };

  return (
    <div className={styles.bulkUpdateBar}>
      <span className={styles.bulkUpdateLabel}>Bulk Update</span>
      <div className={styles.bulkUpdateGroup}>
        <label className={styles.bulkUpdateFieldLabel}>From</label>
        <input
          type="date"
          className={styles.bulkUpdateDateInput}
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
        />
      </div>
      <div className={styles.bulkUpdateGroup}>
        <label className={styles.bulkUpdateFieldLabel}>To</label>
        <input
          type="date"
          className={styles.bulkUpdateDateInput}
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
        />
      </div>
      <div className={styles.bulkUpdateGroup}>
        <label className={styles.bulkUpdateFieldLabel}>Break (min)</label>
        <input
          type="number"
          className={styles.bulkUpdateNumInput}
          min={0}
          placeholder="—"
          value={breakMinutes}
          onChange={(e) => setBreakMinutes(e.target.value)}
        />
      </div>
      <div className={styles.bulkUpdateGroup}>
        <label className={styles.bulkUpdateFieldLabel}>Staff Required</label>
        <input
          type="number"
          className={styles.bulkUpdateNumInput}
          min={1}
          placeholder="—"
          value={staffRequired}
          onChange={(e) => setStaffRequired(e.target.value)}
        />
      </div>
      <button
        className={styles.bulkUpdateApplyBtn}
        disabled={!canApply || isApplying}
        onClick={handleApply}
        title="Apply to all roles in date range"
      >
        {isApplying ? 'Applying...' : 'Apply to All Roles'}
      </button>
    </div>
  );
}

function SortIndicator({ column, active, direction }: { column: SortColumn; active: SortColumn; direction: SortDirection }) {
  if (column !== active) return <span style={{ opacity: 0.3, marginLeft: 4 }}>↕</span>;
  return <span style={{ marginLeft: 4 }}>{direction === 'asc' ? '▲' : '▼'}</span>;
}

function formatStatus(status: string): string {
  return status.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
}

function getStatusClass(status: string, styles: Record<string, string>): string {
  switch (status) {
    case 'open': return styles.open;
    case 'partially_filled': return styles.partial;
    case 'filled': return styles.filled;
    case 'cancelled': return styles.cancelled;
    default: return '';
  }
}

function ViewIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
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

function DuplicateIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
      <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
    </svg>
  );
}

function CancelIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10" />
      <line x1="15" y1="9" x2="9" y2="15" />
      <line x1="9" y1="9" x2="15" y2="15" />
    </svg>
  );
}
