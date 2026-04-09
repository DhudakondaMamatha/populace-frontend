import { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAllocationStore, useShiftsStore, useSitesStore, useRolesStore, useToastStore } from '../stores';
import { AdminOnly } from '../components/permissions/AdminOnly';
import { FilterBar, FilterSelect, FilterDateRange, ClearFiltersButton } from '../components/filters';
import { ManualAllocationModal } from './AllocationPage/ManualAllocationModal';
import {
  ShiftAllocationTable,
  ViewAllocationsModal,
  ReallocateConfirmModal,
  BulkAllocationConfirmModal,
} from './AllocationPage/components';
import { format, addDays } from 'date-fns';
import styles from './AllocationPage.module.css';

type ModalType = 'none' | 'bulkAllocation' | 'manualAssign' | 'viewAllocations' | 'reallocate' | 'confirmReallocateAll';

const STATUS_OPTIONS = [
  { value: 'open', label: 'Open' },
  { value: 'partially_filled', label: 'Partially Filled' },
  { value: 'filled', label: 'Filled' },
];

export function AllocationPage() {
  const { currentRun, recentRuns, fetchRecentRuns, bulkReallocate, isRunning } = useAllocationStore();
  const { showSuccess, showError } = useToastStore();
  const { fetchShifts, shifts, isLoading: shiftsLoading } = useShiftsStore();
  const { sites, fetchSites } = useSitesStore();
  const { roles, fetchRoles } = useRolesStore();

  const [startDate, setStartDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [endDate, setEndDate] = useState(format(addDays(new Date(), 7), 'yyyy-MM-dd'));
  const [siteId, setSiteId] = useState('');
  const [roleId, setRoleId] = useState('');
  const [status, setStatus] = useState('');
  const [activeModal, setActiveModal] = useState<ModalType>('none');
  const [selectedShiftId, setSelectedShiftId] = useState<number | null>(null);

  const siteOptions = useMemo(() =>
    sites.filter(s => s.active).map(s => ({ value: s.id.toString(), label: s.name })),
    [sites]
  );

  const roleOptions = useMemo(() =>
    roles.filter(r => r.active).map(r => ({ value: r.id.toString(), label: r.name })),
    [roles]
  );

  const loadData = useCallback(() => {
    fetchShifts({
      startDate,
      endDate,
      siteId,
      roleId,
      status,
      excludeCancelled: false,
    });
  }, [fetchShifts, startDate, endDate, siteId, roleId, status]);

  useEffect(() => {
    fetchRecentRuns();
    fetchSites({ status: 'active' });
    fetchRoles({ status: 'active' });
  }, [fetchRecentRuns, fetchSites, fetchRoles]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const defaultStartDate = format(new Date(), 'yyyy-MM-dd');
  const defaultEndDate = format(addDays(new Date(), 7), 'yyyy-MM-dd');
  const hasActiveFilters = startDate !== defaultStartDate
    || endDate !== defaultEndDate
    || siteId !== ''
    || roleId !== ''
    || status !== '';

  const handleClearFilters = useCallback(() => {
    setStartDate(defaultStartDate);
    setEndDate(defaultEndDate);
    setSiteId('');
    setRoleId('');
    setStatus('');
  }, [defaultStartDate, defaultEndDate]);

  const handleOpenBulkAllocation = useCallback(() => {
    setActiveModal('bulkAllocation');
  }, []);

  const handleOpenReallocateAll = useCallback(() => {
    setActiveModal('confirmReallocateAll');
  }, []);

  const handleConfirmReallocateAll = useCallback(async () => {
    try {
      await bulkReallocate({ startDate, endDate, forceReallocate: true });
      showSuccess('Re-allocation completed');
      loadData();
    } catch {
      showError('Re-allocation failed');
    }
    setActiveModal('none');
  }, [bulkReallocate, startDate, endDate, showSuccess, showError, loadData]);

  const handleOpenManualAssign = useCallback((shiftId: number) => {
    setSelectedShiftId(shiftId);
    setActiveModal('manualAssign');
  }, []);

  const handleOpenViewAllocations = useCallback((shiftId: number) => {
    setSelectedShiftId(shiftId);
    setActiveModal('viewAllocations');
  }, []);

  const handleOpenReallocate = useCallback((shiftId: number) => {
    setSelectedShiftId(shiftId);
    setActiveModal('reallocate');
  }, []);

  const handleCloseModal = useCallback(() => {
    setActiveModal('none');
    setSelectedShiftId(null);
  }, []);

  const handleOperationComplete = useCallback(() => {
    loadData();
    handleCloseModal();
  }, [loadData, handleCloseModal]);

  const handleAllocationRemoved = useCallback(() => {
    loadData();
  }, [loadData]);

  const latestRun = currentRun || recentRuns[0];

  const displayShifts = shifts.filter(s => s.status !== 'cancelled');
  const hasShifts = displayShifts.length > 0;

  return (
    <div className={styles.page}>
      {!hasShifts && !shiftsLoading && (
        <div className={styles.warningBanner}>
          <WarningIcon />
          <div className={styles.warningContent}>
            <strong>No shifts found for the selected date range.</strong>
            <p>Create shifts from the Shifts page before running allocation.</p>
          </div>
          <Link to="/shifts" className={styles.warningAction}>
            Create Shifts
          </Link>
        </div>
      )}

      <div className={styles.header}>
        <h1 className={styles.title}>Allocation</h1>
        <AdminOnly>
          <div className={styles.headerActions}>
            <button
              onClick={handleOpenBulkAllocation}
              className={styles.runButton}
            >
              Allocate All
            </button>
            <button
              onClick={handleOpenReallocateAll}
              className={styles.reallocateButton}
              disabled={isRunning}
            >
              Re-allocate All
            </button>
          </div>
        </AdminOnly>
      </div>

      <FilterBar>
        <FilterDateRange
          labelFrom="From"
          labelTo="To"
          fromValue={startDate}
          toValue={endDate}
          onFromChange={setStartDate}
          onToChange={setEndDate}
        />
        <FilterSelect
          label="Site"
          value={siteId}
          onChange={setSiteId}
          options={siteOptions}
          placeholder="All sites"
        />
        <FilterSelect
          label="Role"
          value={roleId}
          onChange={setRoleId}
          options={roleOptions}
          placeholder="All roles"
        />
        <FilterSelect
          label="Status"
          value={status}
          onChange={setStatus}
          options={STATUS_OPTIONS}
          placeholder="All"
        />
        <ClearFiltersButton onClick={handleClearFilters} disabled={!hasActiveFilters} />
      </FilterBar>

      <div className={styles.sections}>
        <section className={styles.section}>
          <h2>Allocation Summary</h2>
          <div className={styles.statusCard}>
            <div className={styles.statusItem}>
              <span className={styles.statusLabel}>Status</span>
              <span className={styles.statusValue}>
                {latestRun?.status || '--'}
              </span>
            </div>
            <div className={styles.statusItem}>
              <span className={styles.statusLabel}>Coverage</span>
              <span className={styles.statusValue}>
                {latestRun && latestRun.totalShifts > 0
                  ? `${Math.round((latestRun.shiftsFilled / latestRun.totalShifts) * 100)}%`
                  : '--'}
              </span>
            </div>
            <div className={styles.statusItem}>
              <span className={styles.statusLabel}>Shifts Filled</span>
              <span className={styles.statusValue}>
                {latestRun
                  ? `${latestRun.shiftsFilled}/${latestRun.totalShifts}`
                  : '--'}
              </span>
            </div>
            <div className={styles.statusItem}>
              <span className={styles.statusLabel}>Total Allocations</span>
              <span className={styles.statusValue}>
                {latestRun?.totalAllocations ?? '--'}
              </span>
            </div>
          </div>
        </section>

        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2>Shifts ({displayShifts.length})</h2>
            {shiftsLoading && <span className={styles.loadingIndicator}>Loading...</span>}
          </div>
          <ShiftAllocationTable
            shifts={displayShifts}
            onManualAssign={handleOpenManualAssign}
            onViewAllocations={handleOpenViewAllocations}
            onReallocate={handleOpenReallocate}
          />
        </section>

      </div>

      {activeModal === 'bulkAllocation' && (
        <BulkAllocationConfirmModal
          startDate={startDate}
          endDate={endDate}
          onClose={handleCloseModal}
          onComplete={handleOperationComplete}
        />
      )}

      {activeModal === 'manualAssign' && selectedShiftId && (
        <ManualAllocationModal
          shiftId={selectedShiftId}
          onClose={handleCloseModal}
          onAllocationComplete={handleOperationComplete}
        />
      )}

      {activeModal === 'viewAllocations' && selectedShiftId && (
        <ViewAllocationsModal
          shiftId={selectedShiftId}
          onClose={handleCloseModal}
          onAllocationRemoved={handleAllocationRemoved}
        />
      )}

      {activeModal === 'confirmReallocateAll' && (
        <div className={styles.overlay} onClick={handleCloseModal}>
          <div className={styles.confirmModal} onClick={(e) => e.stopPropagation()}>
            <h3>Confirm Re-allocate All</h3>
            <p>This will clear all auto-allocated staff and re-run allocation for <strong>{startDate}</strong> to <strong>{endDate}</strong>.</p>
            <p className={styles.preserveNote}>Manual allocations will be preserved.</p>
            <div className={styles.confirmActions}>
              <button onClick={handleCloseModal} className={styles.cancelButton}>Cancel</button>
              <button onClick={handleConfirmReallocateAll} className={styles.reallocateButton} disabled={isRunning}>
                {isRunning ? 'Re-allocating...' : 'Confirm Re-allocate'}
              </button>
            </div>
          </div>
        </div>
      )}

      {activeModal === 'reallocate' && selectedShiftId && (
        <ReallocateConfirmModal
          shiftId={selectedShiftId}
          onClose={handleCloseModal}
          onComplete={handleOperationComplete}
        />
      )}
    </div>
  );
}

function WarningIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  );
}
