import { useEffect, useState, useMemo } from 'react';
import { leaveApi } from '../../api/leave.api';
import { LeaveRequest, LeaveType, LeaveRequestCreate, LeaveRequestStatus } from '../../models/leave.types';
import { Staff } from '../../models/staff.types';
import { useStaffStore } from '../../stores';
import { AddLeaveModal } from '../StaffPage/AddLeaveModal';
import { PageLoading } from '../../components/feedback/PageLoading';
import { ErrorMessage } from '../../components/feedback/ErrorMessage';
import { EmptyState } from '../../components/feedback/EmptyState';
import {
  FilterBar,
  FilterSelect,
  FilterInput,
  ClearFiltersButton,
} from '../../components/filters';
import styles from './LeavePage.module.css';

const DEFAULT_FILTERS = { status: '', leaveTypeId: '', search: '' };

export function LeavePage() {
  const { staff, fetchStaff } = useStaffStore();

  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [leaveTypes, setLeaveTypes] = useState<LeaveType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Filters
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const isFiltered = filters.status !== '' || filters.leaveTypeId !== '' || filters.search !== '';

  // Add leave modal
  const [pickingStaff, setPickingStaff] = useState(false);
  const [pickedStaffId, setPickedStaffId] = useState<number | ''>('');
  const [showAddModal, setShowAddModal] = useState(false);

  async function load() {
    setIsLoading(true);
    setError(null);
    try {
      const [requests, types] = await Promise.all([
        leaveApi.getAll(),
        leaveApi.getTypes(),
      ]);
      setLeaveRequests(requests);
      setLeaveTypes(types);
    } catch {
      setError('Failed to load leave data.');
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    load();
    fetchStaff({ status: 'active' });
  }, [fetchStaff]);

  // ── Actions ────────────────────────────────────────────────
  async function handleApprove(id: number) {
    setIsProcessing(true);
    try {
      const updated = await leaveApi.approve(id);
      setLeaveRequests((prev) => prev.map((r) => (r.id === id ? updated : r)));
    } finally {
      setIsProcessing(false);
    }
  }

  async function handleReject(id: number) {
    setIsProcessing(true);
    try {
      const updated = await leaveApi.reject(id);
      setLeaveRequests((prev) => prev.map((r) => (r.id === id ? updated : r)));
    } finally {
      setIsProcessing(false);
    }
  }

  async function handleCancel(id: number) {
    setIsProcessing(true);
    try {
      const updated = await leaveApi.cancel(id);
      setLeaveRequests((prev) => prev.map((r) => (r.id === id ? updated : r)));
    } finally {
      setIsProcessing(false);
    }
  }

  async function handleAddLeave(request: LeaveRequestCreate) {
    const created = await leaveApi.create(request);
    setLeaveRequests((prev) => [created, ...prev]);
  }

  // ── Stats & dashboard data ─────────────────────────────────
  const today = new Date().toISOString().slice(0, 10);

  const stats = useMemo(() => {
    const total = leaveRequests.length;
    const pending = leaveRequests.filter((r) => r.status === 'pending').length;
    const approved = leaveRequests.filter((r) => r.status === 'approved').length;
    const rejected = leaveRequests.filter((r) => r.status === 'rejected').length;
    return { total, pending, approved, rejected };
  }, [leaveRequests]);

  const todayOnLeave = useMemo(
    () =>
      leaveRequests.filter(
        (r) => r.status === 'approved' && r.startDate <= today && r.endDate >= today
      ),
    [leaveRequests, today]
  );

  // ── Filtered list ──────────────────────────────────────────
  const filteredRequests = useMemo(() => {
    return leaveRequests.filter((r) => {
      if (filters.status && r.status !== filters.status) return false;
      if (filters.leaveTypeId && String(r.leaveTypeId) !== filters.leaveTypeId) return false;
      if (
        filters.search &&
        !r.staffName.toLowerCase().includes(filters.search.toLowerCase())
      )
        return false;
      return true;
    });
  }, [leaveRequests, filters]);

  // ── Computed options ───────────────────────────────────────
  const leaveTypeOptions = leaveTypes.map((t) => ({ value: String(t.id), label: t.name }));
  const statusOptions: { value: LeaveRequestStatus; label: string }[] = [
    { value: 'pending', label: 'Pending' },
    { value: 'approved', label: 'Approved' },
    { value: 'rejected', label: 'Rejected' },
    { value: 'cancelled', label: 'Cancelled' },
  ];

  const pickedStaff: Staff | undefined = staff.find((s) => s.id === pickedStaffId);

  // ── Render ─────────────────────────────────────────────────
  if (isLoading) return <PageLoading />;
  if (error) return <ErrorMessage message={error} onRetry={load} />;

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerText}>
          <h1 className={styles.title}>Leave</h1>
          <p className={styles.subtitle}>Manage and review staff leave requests</p>
        </div>
        <button className={styles.addButton} onClick={() => setPickingStaff(true)}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Add Leave
        </button>
      </div>

      {/* Stats */}
      <div className={styles.stats}>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>Total Requests</div>
          <div className={styles.statValue}>{stats.total}</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>Pending</div>
          <div className={`${styles.statValue} ${styles.statValuePending}`}>{stats.pending}</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>Approved</div>
          <div className={`${styles.statValue} ${styles.statValueApproved}`}>{stats.approved}</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>On Leave Today</div>
          <div className={`${styles.statValue} ${styles.statValueApproved}`}>{todayOnLeave.length}</div>
        </div>
      </div>

      {/* Today on leave */}
      {todayOnLeave.length > 0 && (
        <div className={styles.todaySection}>
          <div className={styles.todayHeader}>
            <span className={styles.todayBadge}>Today</span>
            <span className={styles.todayTitle}>Staff on Leave</span>
          </div>
          <div className={styles.todayChips}>
            {todayOnLeave.map((r) => (
              <span key={r.id} className={styles.todayChip}>
                {r.staffName}
                <span className={styles.todayChipType}>{r.leaveTypeName}</span>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Filters */}
      <div className={styles.filters}>
        <FilterBar>
          <FilterInput
            label="Staff"
            value={filters.search}
            onChange={(v) => setFilters((f) => ({ ...f, search: v }))}
            placeholder="Search by name..."
          />
          <FilterSelect
            label="Status"
            value={filters.status}
            onChange={(v) => setFilters((f) => ({ ...f, status: v }))}
            options={statusOptions}
            placeholder="All statuses"
          />
          <FilterSelect
            label="Leave Type"
            value={filters.leaveTypeId}
            onChange={(v) => setFilters((f) => ({ ...f, leaveTypeId: v }))}
            options={leaveTypeOptions}
            placeholder="All types"
          />
          <ClearFiltersButton
            onClick={() => setFilters(DEFAULT_FILTERS)}
            disabled={!isFiltered}
          />
        </FilterBar>
      </div>

      {/* Table */}
      {filteredRequests.length === 0 ? (
        <EmptyState message={isFiltered ? 'No requests match the current filters' : 'No leave requests found'} />
      ) : (
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Staff</th>
                <th>Leave Type</th>
                <th>Date Range</th>
                <th>Days</th>
                <th>Reason</th>
                <th>Status</th>
                <th>Reviewed By</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredRequests.map((r) => (
                <tr key={r.id}>
                  <td className={styles.staffName}>{r.staffName}</td>
                  <td className={styles.leaveType}>{r.leaveTypeName}</td>
                  <td className={styles.dateRange}>
                    {formatDate(r.startDate)} – {formatDate(r.endDate)}
                  </td>
                  <td className={styles.days}>{r.totalDays}d</td>
                  <td>
                    {r.reason ? (
                      <span className={styles.reason} title={r.reason}>{r.reason}</span>
                    ) : (
                      <span className={styles.days}>—</span>
                    )}
                  </td>
                  <td>
                    <span className={getStatusClass(r.status, styles)}>
                      {capitalize(r.status)}
                    </span>
                  </td>
                  <td className={styles.reviewedBy}>
                    {r.reviewedByName ?? '—'}
                  </td>
                  <td>
                    <div className={styles.actions}>
                      {r.status === 'pending' && (
                        <>
                          <button
                            className={styles.btnApprove}
                            onClick={() => handleApprove(r.id)}
                            disabled={isProcessing}
                          >
                            Approve
                          </button>
                          <button
                            className={styles.btnReject}
                            onClick={() => handleReject(r.id)}
                            disabled={isProcessing}
                          >
                            Reject
                          </button>
                        </>
                      )}
                      {(r.status === 'pending' || r.status === 'approved') && (
                        <button
                          className={styles.btnCancel}
                          onClick={() => handleCancel(r.id)}
                          disabled={isProcessing}
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Staff picker before AddLeaveModal */}
      {pickingStaff && (
        <div className={styles.pickerOverlay} onClick={() => setPickingStaff(false)}>
          <div className={styles.pickerModal} onClick={(e) => e.stopPropagation()}>
            <h3 className={styles.pickerTitle}>Select Staff Member</h3>
            <select
              className={styles.pickerSelect}
              value={pickedStaffId}
              onChange={(e) => setPickedStaffId(e.target.value ? Number(e.target.value) : '')}
            >
              <option value="">Choose staff...</option>
              {staff.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.firstName} {s.lastName}
                  {s.employeeCode ? ` (${s.employeeCode})` : ''}
                </option>
              ))}
            </select>
            <div className={styles.pickerActions}>
              <button
                className={styles.pickerCancel}
                onClick={() => { setPickingStaff(false); setPickedStaffId(''); }}
              >
                Cancel
              </button>
              <button
                className={styles.pickerNext}
                disabled={!pickedStaffId}
                onClick={() => { setPickingStaff(false); setShowAddModal(true); }}
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Leave Modal */}
      {showAddModal && pickedStaff && (
        <AddLeaveModal
          staffId={pickedStaff.id}
          staffName={`${pickedStaff.firstName} ${pickedStaff.lastName}`}
          leaveTypes={leaveTypes}
          isOpen={showAddModal}
          onClose={() => { setShowAddModal(false); setPickedStaffId(''); }}
          onSubmit={handleAddLeave}
        />
      )}
    </div>
  );
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
  });
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function getStatusClass(status: string, s: Record<string, string>): string {
  switch (status) {
    case 'pending': return s.statusPending;
    case 'approved': return s.statusApproved;
    case 'rejected': return s.statusRejected;
    case 'cancelled': return s.statusCancelled;
    default: return '';
  }
}
