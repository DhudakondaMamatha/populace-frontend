import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { AllocationRunsPage } from '../AllocationRunsPage';
import type { AllocationRun } from '../../../models/allocationRun.types';

// ── Store mock ───────────────────────────────────────────────
const mockFetchRuns = vi.fn();
const mockClearError = vi.fn();

let mockStoreState: Record<string, unknown> = {};

vi.mock('../../../stores', () => ({
  useAllocationRunStore: () => mockStoreState,
}));

// ── Mock feedback components ─────────────────────────────────
vi.mock('../../../components/feedback/PageLoading', () => ({
  PageLoading: () => <div data-testid="page-loading">Loading...</div>,
}));

vi.mock('../../../components/feedback/ErrorMessage', () => ({
  ErrorMessage: ({ message, onRetry }: { message: string; onRetry: () => void }) => (
    <div data-testid="error-message">
      <span>{message}</span>
      <button onClick={onRetry}>Retry</button>
    </div>
  ),
}));

vi.mock('../../../components/feedback/EmptyState', () => ({
  EmptyState: ({ message }: { message: string }) => (
    <div data-testid="empty-state">{message}</div>
  ),
}));

const sampleRun: AllocationRun = {
  runId: 1,
  businessId: 1,
  idempotencyKey: null,
  runType: 'bulk',
  dateRangeStart: '2024-03-10',
  dateRangeEnd: '2024-03-17',
  status: 'completed',
  totalShifts: 10,
  shiftsFilled: 8,
  shiftsPartial: 1,
  shiftsUnfilled: 1,
  totalAllocations: 20,
  blocksCreated: 5,
  gapsDetected: 2,
  gapsFilled: 1,
  coverUpCount: 3,
  breakBackfills: 2,
  startedAt: '2024-03-10T08:00:00Z',
  completedAt: '2024-03-10T08:05:00Z',
  errorMessage: null,
  errorContext: null,
  createdAt: '2024-03-10T07:59:00Z',
};

function setupStore(overrides: Partial<typeof mockStoreState> = {}) {
  mockStoreState = {
    runs: [sampleRun],
    isLoading: false,
    error: null,
    fetchRuns: mockFetchRuns,
    clearError: mockClearError,
    ...overrides,
  };
}

describe('AllocationRunsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    setupStore();
  });

  // ── Data loading ──────────────────────────────────────────

  it('fetches runs on mount', () => {
    render(<AllocationRunsPage />);
    expect(mockFetchRuns).toHaveBeenCalled();
  });

  // ── Loading state ─────────────────────────────────────────

  it('shows loading component when loading with no data', () => {
    setupStore({ isLoading: true, runs: [] });
    render(<AllocationRunsPage />);

    expect(screen.getByTestId('page-loading')).toBeInTheDocument();
  });

  it('does NOT show loading component when loading with existing data', () => {
    setupStore({ isLoading: true, runs: [sampleRun] });
    render(<AllocationRunsPage />);

    expect(screen.queryByTestId('page-loading')).not.toBeInTheDocument();
  });

  // ── Error state ───────────────────────────────────────────

  it('shows error message when error exists', () => {
    setupStore({ error: 'Network failure', runs: [] });
    render(<AllocationRunsPage />);

    expect(screen.getByTestId('error-message')).toBeInTheDocument();
    expect(screen.getByText('Network failure')).toBeInTheDocument();
  });

  it('retries by clearing error and re-fetching', () => {
    setupStore({ error: 'Server error', runs: [] });
    render(<AllocationRunsPage />);

    fireEvent.click(screen.getByText('Retry'));

    expect(mockClearError).toHaveBeenCalled();
    expect(mockFetchRuns).toHaveBeenCalledTimes(2); // mount + retry
  });

  // ── Empty state ───────────────────────────────────────────

  it('shows empty state when no runs and no error', () => {
    setupStore({ runs: [], error: null });
    render(<AllocationRunsPage />);

    expect(screen.getByTestId('empty-state')).toBeInTheDocument();
    expect(screen.getByText('No allocation runs found')).toBeInTheDocument();
  });

  // ── Table rendering ───────────────────────────────────────

  it('renders page title and subtitle', () => {
    render(<AllocationRunsPage />);

    expect(screen.getByText('Allocation Runs')).toBeInTheDocument();
    expect(screen.getByText('View allocation processing history')).toBeInTheDocument();
  });

  it('renders table headers', () => {
    // Use empty runs to avoid status badge collision with "Completed" header
    setupStore({ runs: [] });
    render(<AllocationRunsPage />);

    // With empty runs, the empty state is shown instead of table.
    // So test headers with a non-completed run to avoid ambiguity.
    setupStore({ runs: [{ ...sampleRun, status: 'pending' }] });
    const { container } = render(<AllocationRunsPage />);

    const headers = container.querySelectorAll('th');
    const headerTexts = Array.from(headers).map((h) => h.textContent);

    expect(headerTexts).toContain('Run ID');
    expect(headerTexts).toContain('Status');
    expect(headerTexts).toContain('Date Range');
    expect(headerTexts).toContain('Shifts');
    expect(headerTexts).toContain('Blocks');
    expect(headerTexts).toContain('Cover Up');
    expect(headerTexts).toContain('Backfills');
    expect(headerTexts).toContain('Completed');
  });

  it('renders run data in table row', () => {
    const { container } = render(<AllocationRunsPage />);

    // Verify via row cells to avoid ambiguous text matches
    const rows = container.querySelectorAll('tbody tr');
    expect(rows).toHaveLength(1);

    const cells = rows[0].querySelectorAll('td');
    expect(cells[0].textContent).toBe('1'); // Run ID
    expect(cells[1].textContent).toBe('Completed'); // Status
    expect(cells[2].textContent).toContain('2024-03-10'); // Date range start
    expect(cells[2].textContent).toContain('2024-03-17'); // Date range end
    expect(cells[3].textContent).toBe('10'); // Shifts
    expect(cells[4].textContent).toBe('5'); // Blocks
    expect(cells[5].textContent).toBe('3'); // Cover Up
    expect(cells[6].textContent).toBe('2'); // Backfills
  });

  // ── Status formatting ─────────────────────────────────────

  it('formats pending status', () => {
    setupStore({ runs: [{ ...sampleRun, id: 2, status: 'pending' }] });
    render(<AllocationRunsPage />);
    expect(screen.getByText('Pending')).toBeInTheDocument();
  });

  it('formats processing status', () => {
    setupStore({ runs: [{ ...sampleRun, id: 3, status: 'processing' }] });
    render(<AllocationRunsPage />);
    expect(screen.getByText('Processing')).toBeInTheDocument();
  });

  it('formats failed status', () => {
    setupStore({ runs: [{ ...sampleRun, id: 4, status: 'failed' }] });
    render(<AllocationRunsPage />);
    expect(screen.getByText('Failed')).toBeInTheDocument();
  });

  it('formats cancelled status', () => {
    setupStore({ runs: [{ ...sampleRun, id: 5, status: 'cancelled' }] });
    render(<AllocationRunsPage />);
    expect(screen.getByText('Cancelled')).toBeInTheDocument();
  });

  // ── DateTime formatting ───────────────────────────────────

  it('shows dash for null completedAt', () => {
    setupStore({ runs: [{ ...sampleRun, completedAt: null }] });
    render(<AllocationRunsPage />);

    expect(screen.getByText('-')).toBeInTheDocument();
  });

  it('formats completedAt as locale string', () => {
    render(<AllocationRunsPage />);

    // The formatted date will be locale-dependent, just verify it's not a dash
    // If completedAt is set, it should NOT show a single '-' for that cell
    // Instead it shows a locale-formatted date string
    const formattedDate = new Date('2024-03-10T08:05:00Z').toLocaleString();
    expect(screen.getByText(formattedDate)).toBeInTheDocument();
  });

  // ── Multiple runs ─────────────────────────────────────────

  it('renders multiple rows for multiple runs', () => {
    const run2: AllocationRun = {
      ...sampleRun,
      runId: 2,
      status: 'failed',
      dateRangeStart: '2024-03-18',
      dateRangeEnd: '2024-03-25',
    };
    setupStore({ runs: [sampleRun, run2] });

    const { container } = render(<AllocationRunsPage />);

    const rows = container.querySelectorAll('tbody tr');
    expect(rows).toHaveLength(2);

    // First row = sampleRun
    expect(rows[0].querySelectorAll('td')[0].textContent).toBe('1');
    expect(rows[0].querySelectorAll('td')[1].textContent).toBe('Completed');

    // Second row = run2
    expect(rows[1].querySelectorAll('td')[0].textContent).toBe('2');
    expect(rows[1].querySelectorAll('td')[1].textContent).toBe('Failed');
  });
});
