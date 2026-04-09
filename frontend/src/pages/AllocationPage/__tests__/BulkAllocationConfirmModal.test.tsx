import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BulkAllocationConfirmModal } from '../components/BulkAllocationConfirmModal';
import type { AllocationPreCheckResponse } from '../../../models/allocation.types';

const mockRunAllocation = vi.fn();
const mockBulkReallocate = vi.fn();
const mockPrecheckAllocation = vi.fn();
const mockClearPrecheck = vi.fn();
const mockShowSuccess = vi.fn();
const mockShowError = vi.fn();

let mockStoreState: Record<string, unknown> = {};

vi.mock('../../../stores', () => ({
  useAllocationStore: () => mockStoreState,
  useToastStore: () => ({
    showSuccess: mockShowSuccess,
    showError: mockShowError,
  }),
}));

const cleanPrecheck: AllocationPreCheckResponse = {
  totalShifts: 10,
  openShifts: 7,
  partialShifts: 3,
  filledShifts: 0,
  autoAllocationsToRemove: 0,
  manualAllocationsPreserved: 0,
  hasFilledShifts: false,
  warningMessage: null,
};

const filledPrecheck: AllocationPreCheckResponse = {
  totalShifts: 10,
  openShifts: 2,
  partialShifts: 3,
  filledShifts: 5,
  autoAllocationsToRemove: 12,
  manualAllocationsPreserved: 3,
  hasFilledShifts: true,
  warningMessage: 'Some shifts already have allocations',
};

function setupStore(overrides: Partial<typeof mockStoreState> = {}) {
  mockStoreState = {
    runAllocation: mockRunAllocation,
    bulkReallocate: mockBulkReallocate,
    precheckAllocation: mockPrecheckAllocation,
    precheck: cleanPrecheck,
    isPrechecking: false,
    isRunning: false,
    clearPrecheck: mockClearPrecheck,
    ...overrides,
  };
}

describe('BulkAllocationConfirmModal', () => {
  const defaultProps = {
    startDate: '2024-03-10',
    endDate: '2024-03-17',
    onClose: vi.fn(),
    onComplete: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    setupStore();
  });

  it('runs precheck on mount', () => {
    render(<BulkAllocationConfirmModal {...defaultProps} />);

    expect(mockPrecheckAllocation).toHaveBeenCalledWith('2024-03-10', '2024-03-17');
  });

  it('clears precheck on unmount', () => {
    const { unmount } = render(<BulkAllocationConfirmModal {...defaultProps} />);
    unmount();

    expect(mockClearPrecheck).toHaveBeenCalled();
  });

  it('shows prechecking state', () => {
    setupStore({ isPrechecking: true, precheck: null });
    render(<BulkAllocationConfirmModal {...defaultProps} />);

    expect(screen.getByText('Checking allocation status...')).toBeInTheDocument();
  });

  describe('clean allocation flow (no filled shifts)', () => {
    it('shows open and partial shift counts', () => {
      render(<BulkAllocationConfirmModal {...defaultProps} />);

      expect(screen.getByText('7')).toBeInTheDocument(); // open
      expect(screen.getByText('3')).toBeInTheDocument(); // partial
      expect(screen.getByText('10')).toBeInTheDocument(); // total to allocate
    });

    it('shows Run Allocation button', () => {
      render(<BulkAllocationConfirmModal {...defaultProps} />);

      expect(screen.getByText('Run Allocation')).toBeInTheDocument();
    });

    it('calls runAllocation on confirm', async () => {
      mockRunAllocation.mockResolvedValue({
        runId: 1,
        status: 'completed',
        totalShifts: 10,
        shiftsFilled: 8,
        shiftsPartial: 2,
        shiftsUnfilled: 0,
        totalAllocations: 20,
        businessId: null, idempotencyKey: null, runType: null,
        dateRangeStart: null, dateRangeEnd: null,
        blocksCreated: 0, gapsDetected: 0, gapsFilled: 0,
        coverUpCount: 0, breakBackfills: 0,
        startedAt: null, completedAt: null,
        errorMessage: null, errorContext: null, createdAt: null,
      });

      render(<BulkAllocationConfirmModal {...defaultProps} />);

      fireEvent.click(screen.getByText('Run Allocation'));

      await waitFor(() => {
        expect(mockRunAllocation).toHaveBeenCalledWith({
          startDate: '2024-03-10',
          endDate: '2024-03-17',
        });
      });

      await waitFor(() => {
        expect(mockShowSuccess).toHaveBeenCalledWith('Bulk allocation completed');
      });
    });

    it('shows error on allocation failure', async () => {
      mockRunAllocation.mockRejectedValue(new Error('Failed'));

      render(<BulkAllocationConfirmModal {...defaultProps} />);

      fireEvent.click(screen.getByText('Run Allocation'));

      await waitFor(() => {
        expect(mockShowError).toHaveBeenCalledWith('Bulk allocation failed');
      });
    });

    it('disables Run Allocation button when running', () => {
      setupStore({ isRunning: true });
      render(<BulkAllocationConfirmModal {...defaultProps} />);

      expect(screen.getByText('Allocating...')).toBeDisabled();
    });
  });

  describe('reallocation flow (filled shifts exist)', () => {
    beforeEach(() => {
      setupStore({ precheck: filledPrecheck });
    });

    it('shows warning about filled shifts', () => {
      render(<BulkAllocationConfirmModal {...defaultProps} />);

      expect(screen.getByText(/5 shifts are already filled/)).toBeInTheDocument();
    });

    it('shows auto allocations to remove and manual to preserve', () => {
      render(<BulkAllocationConfirmModal {...defaultProps} />);

      expect(screen.getByText('12')).toBeInTheDocument(); // auto to remove
      // "3" appears multiple times (partial shifts + manual preserved), verify via label
      const manualLabel = screen.getByText('Manual allocations preserved:');
      expect(manualLabel.nextElementSibling).toHaveTextContent('3');
    });

    it('shows Re-allocate All button instead of Run Allocation', () => {
      render(<BulkAllocationConfirmModal {...defaultProps} />);

      expect(screen.getByText('Re-allocate All')).toBeInTheDocument();
      expect(screen.queryByText('Run Allocation')).not.toBeInTheDocument();
    });

    it('calls bulkReallocate with forceReallocate', async () => {
      mockBulkReallocate.mockResolvedValue({
        runId: 2,
        status: 'completed',
        totalShifts: 10,
        shiftsFilled: 9,
        shiftsPartial: 1,
        shiftsUnfilled: 0,
        totalAllocations: 25,
        businessId: null, idempotencyKey: null, runType: null,
        dateRangeStart: null, dateRangeEnd: null,
        blocksCreated: 0, gapsDetected: 0, gapsFilled: 0,
        coverUpCount: 0, breakBackfills: 0,
        startedAt: null, completedAt: null,
        errorMessage: null, errorContext: null, createdAt: null,
      });

      render(<BulkAllocationConfirmModal {...defaultProps} />);

      fireEvent.click(screen.getByText('Re-allocate All'));

      await waitFor(() => {
        expect(mockBulkReallocate).toHaveBeenCalledWith({
          startDate: '2024-03-10',
          endDate: '2024-03-17',
          forceReallocate: true,
        });
      });

      await waitFor(() => {
        expect(mockShowSuccess).toHaveBeenCalledWith('Re-allocation completed');
      });
    });

    it('shows manual preservation note', () => {
      render(<BulkAllocationConfirmModal {...defaultProps} />);

      expect(screen.getByText(/MANUAL/)).toBeInTheDocument();
      expect(screen.getByText(/allocations will be preserved/)).toBeInTheDocument();
    });
  });

  describe('double-submit prevention', () => {
    it('prevents double-click on Run Allocation', async () => {
      let resolvePromise: (value: unknown) => void;
      mockRunAllocation.mockImplementation(
        () => new Promise((resolve) => { resolvePromise = resolve; })
      );

      render(<BulkAllocationConfirmModal {...defaultProps} />);

      const btn = screen.getByText('Run Allocation');
      fireEvent.click(btn);
      fireEvent.click(btn); // second click

      // Should only be called once due to isSubmitting guard
      expect(mockRunAllocation).toHaveBeenCalledTimes(1);

      // Resolve to cleanup
      resolvePromise!({
        runId: 1, status: 'completed', totalShifts: 0,
        shiftsFilled: 0, shiftsPartial: 0, shiftsUnfilled: 0,
        totalAllocations: 0, businessId: null, idempotencyKey: null, runType: null,
        dateRangeStart: null, dateRangeEnd: null,
        blocksCreated: 0, gapsDetected: 0, gapsFilled: 0,
        coverUpCount: 0, breakBackfills: 0,
        startedAt: null, completedAt: null,
        errorMessage: null, errorContext: null, createdAt: null,
      });
    });

    it('prevents double-click on Re-allocate All', async () => {
      setupStore({ precheck: filledPrecheck });
      let resolvePromise: (value: unknown) => void;
      mockBulkReallocate.mockImplementation(
        () => new Promise((resolve) => { resolvePromise = resolve; })
      );

      render(<BulkAllocationConfirmModal {...defaultProps} />);

      const btn = screen.getByText('Re-allocate All');
      fireEvent.click(btn);
      fireEvent.click(btn); // second click

      expect(mockBulkReallocate).toHaveBeenCalledTimes(1);

      resolvePromise!({
        runId: 1, status: 'completed', totalShifts: 0,
        shiftsFilled: 0, shiftsPartial: 0, shiftsUnfilled: 0,
        totalAllocations: 0, businessId: null, idempotencyKey: null, runType: null,
        dateRangeStart: null, dateRangeEnd: null,
        blocksCreated: 0, gapsDetected: 0, gapsFilled: 0,
        coverUpCount: 0, breakBackfills: 0,
        startedAt: null, completedAt: null,
        errorMessage: null, errorContext: null, createdAt: null,
      });
    });

    it('re-enables after completion', async () => {
      mockRunAllocation.mockResolvedValue({
        runId: 1, status: 'completed', totalShifts: 5,
        shiftsFilled: 5, shiftsPartial: 0, shiftsUnfilled: 0,
        totalAllocations: 10, businessId: null, idempotencyKey: null, runType: null,
        dateRangeStart: null, dateRangeEnd: null,
        blocksCreated: 0, gapsDetected: 0, gapsFilled: 0,
        coverUpCount: 0, breakBackfills: 0,
        startedAt: null, completedAt: null,
        errorMessage: null, errorContext: null, createdAt: null,
      });

      render(<BulkAllocationConfirmModal {...defaultProps} />);

      fireEvent.click(screen.getByText('Run Allocation'));

      await waitFor(() => {
        // After success, result screen shows Done button
        expect(screen.getByText('Done')).toBeInTheDocument();
      });
    });
  });

  describe('result display', () => {
    it('shows allocation results after completion', async () => {
      mockRunAllocation.mockResolvedValue({
        runId: 1,
        status: 'completed',
        totalShifts: 10,
        shiftsFilled: 8,
        shiftsPartial: 1,
        shiftsUnfilled: 1,
        totalAllocations: 20,
        totalCost: 5000,
        coveragePercent: 85,
        startedAt: null,
        completedAt: null,
        gaps: [],
      });

      render(<BulkAllocationConfirmModal {...defaultProps} />);

      fireEvent.click(screen.getByText('Run Allocation'));

      await waitFor(() => {
        expect(screen.getByText('Allocation Complete')).toBeInTheDocument();
        expect(screen.getByText('80%')).toBeInTheDocument();
      });
    });

    it('calls onComplete and onClose when Done clicked', async () => {
      mockRunAllocation.mockResolvedValue({
        runId: 1, status: 'completed', totalShifts: 5,
        shiftsFilled: 5, shiftsPartial: 0, shiftsUnfilled: 0,
        totalAllocations: 10, businessId: null, idempotencyKey: null, runType: null,
        dateRangeStart: null, dateRangeEnd: null,
        blocksCreated: 0, gapsDetected: 0, gapsFilled: 0,
        coverUpCount: 0, breakBackfills: 0,
        startedAt: null, completedAt: null,
        errorMessage: null, errorContext: null, createdAt: null,
      });

      render(<BulkAllocationConfirmModal {...defaultProps} />);

      fireEvent.click(screen.getByText('Run Allocation'));

      await waitFor(() => {
        expect(screen.getByText('Done')).toBeInTheDocument();
      });

      fireEvent.click(screen.getByText('Done'));

      expect(defaultProps.onComplete).toHaveBeenCalled();
      expect(defaultProps.onClose).toHaveBeenCalled();
    });
  });
});
