import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { AllocationPage } from '../../AllocationPage';
import type { Shift } from '../../../models/shift.types';

// ── Mock react-router-dom ──────────────────────────────────────
vi.mock('react-router-dom', () => ({
  Link: ({ children, to, ...rest }: { children: React.ReactNode; to: string }) => (
    <a href={to} {...rest}>{children}</a>
  ),
}));

// ── Mock date-fns to control "today" ────────────────────────────
vi.mock('date-fns', () => ({
  format: (_date: Date, fmt: string) => {
    if (fmt === 'yyyy-MM-dd') return '2024-03-10';
    return '2024-03-10';
  },
  addDays: (date: Date, days: number) => new Date(date.getTime() + days * 86400000),
}));

// ── Store mocks ────────────────────────────────────────────────
const mockFetchRecentRuns = vi.fn();
const mockFetchShifts = vi.fn();
const mockFetchSites = vi.fn();
const mockFetchRoles = vi.fn();

let allocationStoreState: Record<string, unknown> = {};
let shiftsStoreState: Record<string, unknown> = {};
let sitesStoreState: Record<string, unknown> = {};
let rolesStoreState: Record<string, unknown> = {};

vi.mock('../../../stores', () => ({
  useAllocationStore: () => allocationStoreState,
  useShiftsStore: () => shiftsStoreState,
  useSitesStore: () => sitesStoreState,
  useRolesStore: () => rolesStoreState,
}));

// ── Mock child components to simplify ──────────────────────────
vi.mock('../../../components/permissions/AdminOnly', () => ({
  AdminOnly: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

vi.mock('../../../components/filters', () => ({
  FilterBar: ({ children }: { children: React.ReactNode }) => <div data-testid="filter-bar">{children}</div>,
  FilterSelect: ({ label, value, onChange, options, placeholder }: {
    label: string; value: string; onChange: (v: string) => void;
    options: { value: string; label: string }[]; placeholder: string;
  }) => (
    <select data-testid={`filter-${label.toLowerCase()}`} value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="">{placeholder}</option>
      {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  ),
  FilterDateRange: ({ fromValue, toValue, onFromChange, onToChange }: {
    labelFrom: string; labelTo: string; fromValue: string; toValue: string;
    onFromChange: (v: string) => void; onToChange: (v: string) => void;
  }) => (
    <div data-testid="date-range">
      <input data-testid="date-from" value={fromValue} onChange={(e) => onFromChange(e.target.value)} />
      <input data-testid="date-to" value={toValue} onChange={(e) => onToChange(e.target.value)} />
    </div>
  ),
  ClearFiltersButton: ({ onClick, disabled }: { onClick: () => void; disabled: boolean }) => (
    <button data-testid="clear-filters" onClick={onClick} disabled={disabled}>Clear Filters</button>
  ),
}));

// Mock child modals and table as simple stubs
vi.mock('../ManualAllocationModal', () => ({
  ManualAllocationModal: ({ shiftId, onClose }: { shiftId: number; onClose: () => void }) => (
    <div data-testid="manual-allocation-modal">ManualModal shiftId={shiftId} <button onClick={onClose}>CloseManual</button></div>
  ),
}));

vi.mock('../components', () => ({
  ShiftAllocationTable: ({ shifts, onManualAssign, onViewAllocations, onReallocate }: {
    shifts: Shift[]; onManualAssign: (id: number) => void;
    onViewAllocations: (id: number) => void; onReallocate: (id: number) => void;
  }) => (
    <div data-testid="shift-table">
      {shifts.length === 0 && <span>No shifts</span>}
      {shifts.map((s) => (
        <div key={s.id} data-testid={`shift-row-${s.id}`}>
          <span>{s.siteName}</span>
          <button onClick={() => onManualAssign(s.id)}>Assign-{s.id}</button>
          <button onClick={() => onViewAllocations(s.id)}>View-{s.id}</button>
          <button onClick={() => onReallocate(s.id)}>Reallocate-{s.id}</button>
        </div>
      ))}
    </div>
  ),
  ViewAllocationsModal: ({ shiftId, onClose }: { shiftId: number; onClose: () => void }) => (
    <div data-testid="view-allocations-modal">ViewModal shiftId={shiftId} <button onClick={onClose}>CloseView</button></div>
  ),
  ReallocateConfirmModal: ({ shiftId, onClose }: { shiftId: number; onClose: () => void }) => (
    <div data-testid="reallocate-modal">ReallocateModal shiftId={shiftId} <button onClick={onClose}>CloseReallocate</button></div>
  ),
  BulkAllocationConfirmModal: ({ onClose }: { onClose: () => void }) => (
    <div data-testid="bulk-allocation-modal">BulkModal <button onClick={onClose}>CloseBulk</button></div>
  ),
}));

const sampleShifts: Shift[] = [
  {
    id: 1, siteId: 10, siteName: 'Site A', roleId: 20, roleName: 'Guard',
    shiftDate: '2024-03-10', startTime: '08:00', endTime: '16:00',
    breakDurationMinutes: 30, totalHours: 8, staffRequired: 3, staffAllocated: 2,
    status: 'open', notes: null, fillRate: null,
  },
  {
    id: 2, siteId: 10, siteName: 'Site A', roleId: 21, roleName: 'Supervisor',
    shiftDate: '2024-03-10', startTime: '08:00', endTime: '16:00',
    breakDurationMinutes: 30, totalHours: 8, staffRequired: 2, staffAllocated: 2,
    status: 'filled', notes: null, fillRate: null,
  },
  {
    id: 3, siteId: 10, siteName: 'Site B', roleId: 20, roleName: 'Guard',
    shiftDate: '2024-03-11', startTime: '08:00', endTime: '16:00',
    breakDurationMinutes: 30, totalHours: 8, staffRequired: 1, staffAllocated: 0,
    status: 'cancelled', notes: null, fillRate: null,
  },
];

const sampleRun = {
  runId: 1,
  businessId: null,
  idempotencyKey: null,
  runType: null,
  status: 'completed',
  dateRangeStart: null,
  dateRangeEnd: null,
  totalShifts: 10,
  shiftsFilled: 8,
  shiftsPartial: 1,
  shiftsUnfilled: 1,
  totalAllocations: 20,
  blocksCreated: 0,
  gapsDetected: 0,
  gapsFilled: 0,
  coverUpCount: 0,
  breakBackfills: 0,
  startedAt: null,
  completedAt: null,
  errorMessage: null,
  errorContext: null,
  createdAt: null,
};

function setupStores(overrides: {
  allocation?: Partial<typeof allocationStoreState>;
  shifts?: Partial<typeof shiftsStoreState>;
  sites?: Partial<typeof sitesStoreState>;
  roles?: Partial<typeof rolesStoreState>;
} = {}) {
  allocationStoreState = {
    currentRun: null,
    recentRuns: [],
    fetchRecentRuns: mockFetchRecentRuns,
    ...overrides.allocation,
  };
  shiftsStoreState = {
    shifts: sampleShifts,
    isLoading: false,
    fetchShifts: mockFetchShifts,
    ...overrides.shifts,
  };
  sitesStoreState = {
    sites: [{ id: 10, name: 'Site A', active: true }, { id: 11, name: 'Site B', active: true }],
    fetchSites: mockFetchSites,
    ...overrides.sites,
  };
  rolesStoreState = {
    roles: [{ id: 20, name: 'Guard', active: true }, { id: 21, name: 'Supervisor', active: true }],
    fetchRoles: mockFetchRoles,
    ...overrides.roles,
  };
}

describe('AllocationPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    setupStores();
  });

  // ── Initial data loading ───────────────────────────────────

  it('fetches recent runs, sites, and roles on mount', () => {
    render(<AllocationPage />);

    expect(mockFetchRecentRuns).toHaveBeenCalled();
    expect(mockFetchSites).toHaveBeenCalledWith({ status: 'active' });
    expect(mockFetchRoles).toHaveBeenCalledWith({ status: 'active' });
  });

  it('fetches shifts on mount', () => {
    render(<AllocationPage />);

    expect(mockFetchShifts).toHaveBeenCalledWith(
      expect.objectContaining({
        startDate: '2024-03-10',
        excludeCancelled: false,
      })
    );
  });

  // ── Warning banner ─────────────────────────────────────────

  it('shows warning banner when no non-cancelled shifts exist', () => {
    setupStores({
      shifts: { shifts: [], isLoading: false, fetchShifts: mockFetchShifts },
    });

    render(<AllocationPage />);

    expect(screen.getByText('No shifts found for the selected date range.')).toBeInTheDocument();
    expect(screen.getByText('Create Shifts')).toBeInTheDocument();
  });

  it('shows warning banner when all shifts are cancelled', () => {
    const cancelledOnly: Shift[] = [
      { ...sampleShifts[0], id: 99, status: 'cancelled' },
    ];
    setupStores({
      shifts: { shifts: cancelledOnly, isLoading: false, fetchShifts: mockFetchShifts },
    });

    render(<AllocationPage />);

    expect(screen.getByText('No shifts found for the selected date range.')).toBeInTheDocument();
  });

  it('hides warning banner when non-cancelled shifts exist', () => {
    render(<AllocationPage />);

    expect(screen.queryByText('No shifts found for the selected date range.')).not.toBeInTheDocument();
  });

  it('hides warning banner while loading', () => {
    setupStores({
      shifts: { shifts: [], isLoading: true, fetchShifts: mockFetchShifts },
    });

    render(<AllocationPage />);

    expect(screen.queryByText('No shifts found for the selected date range.')).not.toBeInTheDocument();
  });

  // ── Cancelled shift filtering ──────────────────────────────

  it('filters cancelled shifts from the shift table', () => {
    render(<AllocationPage />);

    // sampleShifts has 3 shifts: 2 non-cancelled, 1 cancelled
    expect(screen.getByTestId('shift-row-1')).toBeInTheDocument();
    expect(screen.getByTestId('shift-row-2')).toBeInTheDocument();
    expect(screen.queryByTestId('shift-row-3')).not.toBeInTheDocument();
  });

  it('shows correct shift count excluding cancelled', () => {
    render(<AllocationPage />);

    expect(screen.getByText('Shifts (2)')).toBeInTheDocument();
  });

  // ── Allocation summary ─────────────────────────────────────

  it('shows dashes when no runs exist', () => {
    render(<AllocationPage />);

    const dashes = screen.getAllByText('--');
    expect(dashes.length).toBeGreaterThanOrEqual(3);
  });

  it('shows summary from currentRun when available', () => {
    setupStores({
      allocation: { currentRun: sampleRun, recentRuns: [], fetchRecentRuns: mockFetchRecentRuns },
    });

    render(<AllocationPage />);

    expect(screen.getByText('completed')).toBeInTheDocument();
    expect(screen.getByText('80%')).toBeInTheDocument();
    expect(screen.getByText('8/10')).toBeInTheDocument();
    expect(screen.getByText('20')).toBeInTheDocument();
  });

  it('falls back to first recentRun when no currentRun', () => {
    setupStores({
      allocation: { currentRun: null, recentRuns: [sampleRun], fetchRecentRuns: mockFetchRecentRuns },
    });

    render(<AllocationPage />);

    expect(screen.getByText('80%')).toBeInTheDocument();
  });

  // ── Loading indicator ──────────────────────────────────────

  it('shows Loading indicator when shifts are loading', () => {
    setupStores({
      shifts: { shifts: sampleShifts, isLoading: true, fetchShifts: mockFetchShifts },
    });

    render(<AllocationPage />);

    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });

  // ── Allocate All button ────────────────────────────────────

  it('renders Allocate All button', () => {
    render(<AllocationPage />);

    expect(screen.getByText('Allocate All')).toBeInTheDocument();
  });

  // ── Modal state machine ────────────────────────────────────

  describe('modal management', () => {
    it('opens bulk allocation modal when Allocate All clicked', () => {
      render(<AllocationPage />);

      fireEvent.click(screen.getByText('Allocate All'));

      expect(screen.getByTestId('bulk-allocation-modal')).toBeInTheDocument();
    });

    it('opens manual allocation modal when Assign clicked', () => {
      render(<AllocationPage />);

      fireEvent.click(screen.getByText('Assign-1'));

      expect(screen.getByTestId('manual-allocation-modal')).toBeInTheDocument();
      expect(screen.getByText(/shiftId=1/)).toBeInTheDocument();
    });

    it('opens view allocations modal when View clicked', () => {
      render(<AllocationPage />);

      fireEvent.click(screen.getByText('View-1'));

      expect(screen.getByTestId('view-allocations-modal')).toBeInTheDocument();
      expect(screen.getByText(/shiftId=1/)).toBeInTheDocument();
    });

    it('opens reallocate modal when Reallocate clicked', () => {
      render(<AllocationPage />);

      fireEvent.click(screen.getByText('Reallocate-2'));

      expect(screen.getByTestId('reallocate-modal')).toBeInTheDocument();
      expect(screen.getByText(/shiftId=2/)).toBeInTheDocument();
    });

    it('closes modal when close callback is called', () => {
      render(<AllocationPage />);

      fireEvent.click(screen.getByText('Allocate All'));
      expect(screen.getByTestId('bulk-allocation-modal')).toBeInTheDocument();

      fireEvent.click(screen.getByText('CloseBulk'));
      expect(screen.queryByTestId('bulk-allocation-modal')).not.toBeInTheDocument();
    });

    it('only shows one modal at a time', () => {
      render(<AllocationPage />);

      // Open bulk modal
      fireEvent.click(screen.getByText('Allocate All'));
      expect(screen.getByTestId('bulk-allocation-modal')).toBeInTheDocument();

      // Close it
      fireEvent.click(screen.getByText('CloseBulk'));

      // Open manual assign
      fireEvent.click(screen.getByText('Assign-1'));
      expect(screen.getByTestId('manual-allocation-modal')).toBeInTheDocument();
      expect(screen.queryByTestId('bulk-allocation-modal')).not.toBeInTheDocument();
    });
  });

  // ── Filter bar ─────────────────────────────────────────────

  describe('filter management', () => {
    it('renders date range, site, role, and status filters', () => {
      render(<AllocationPage />);

      expect(screen.getByTestId('filter-bar')).toBeInTheDocument();
      expect(screen.getByTestId('date-range')).toBeInTheDocument();
      expect(screen.getByTestId('filter-site')).toBeInTheDocument();
      expect(screen.getByTestId('filter-role')).toBeInTheDocument();
      expect(screen.getByTestId('filter-status')).toBeInTheDocument();
    });

    it('clears filters disables clear button when at defaults', () => {
      render(<AllocationPage />);

      expect(screen.getByTestId('clear-filters')).toBeDisabled();
    });

    it('re-fetches shifts when filters change', () => {
      render(<AllocationPage />);

      const initialCallCount = mockFetchShifts.mock.calls.length;

      // Change site filter
      fireEvent.change(screen.getByTestId('filter-site'), { target: { value: '10' } });

      // Should trigger a re-fetch via useEffect
      expect(mockFetchShifts.mock.calls.length).toBeGreaterThan(initialCallCount);
    });
  });

  // ── Page title ─────────────────────────────────────────────

  it('renders page title', () => {
    render(<AllocationPage />);

    expect(screen.getByText('Allocation')).toBeInTheDocument();
  });
});
