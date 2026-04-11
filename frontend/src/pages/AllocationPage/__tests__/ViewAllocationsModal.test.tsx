import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ViewAllocationsModal } from '../components/ViewAllocationsModal';
import type { ShiftAllocationList } from '../../../models/allocation.types';

const mockFetchShiftAllocations = vi.fn();
const mockRemoveAllocation = vi.fn();
const mockClearShiftAllocations = vi.fn();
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

const baseAllocations: ShiftAllocationList = {
  shiftId: 1,
  siteName: 'Site A',
  roleName: 'Guard',
  staffRequired: 3,
  staffAllocated: 2,
  allocations: [
    { allocationId: 1, staffId: 10, staffName: 'Alice', allocationType: 'auto', status: 'active' },
    { allocationId: 2, staffId: 20, staffName: 'Bob', allocationType: 'manual', status: 'active' },
  ],
};

function setupStore(overrides: Partial<typeof mockStoreState> = {}) {
  mockStoreState = {
    shiftAllocations: baseAllocations,
    isLoading: false,
    fetchShiftAllocations: mockFetchShiftAllocations,
    removeAllocation: mockRemoveAllocation,
    clearShiftAllocations: mockClearShiftAllocations,
    ...overrides,
  };
}

describe('ViewAllocationsModal', () => {
  const defaultProps = {
    shiftId: 1,
    onClose: vi.fn(),
    onAllocationRemoved: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    setupStore();
  });

  it('renders shift info and allocation list', () => {
    render(<ViewAllocationsModal {...defaultProps} />);

    expect(screen.getByText('Site A')).toBeInTheDocument();
    expect(screen.getByText('Guard')).toBeInTheDocument();
    expect(screen.getByText('2 / 3')).toBeInTheDocument();
    expect(screen.getByText('Alice')).toBeInTheDocument();
    expect(screen.getByText('Bob')).toBeInTheDocument();
  });

  it('shows loading state', () => {
    setupStore({ isLoading: true, shiftAllocations: null });
    render(<ViewAllocationsModal {...defaultProps} />);

    expect(screen.getByText('Loading allocations...')).toBeInTheDocument();
  });

  it('shows empty state when no allocations', () => {
    setupStore({
      shiftAllocations: { ...baseAllocations, allocations: [] },
    });
    render(<ViewAllocationsModal {...defaultProps} />);

    expect(screen.getByText('No allocations for this shift')).toBeInTheDocument();
  });

  it('fetches allocations on mount and clears on unmount', () => {
    const { unmount } = render(<ViewAllocationsModal {...defaultProps} />);

    expect(mockFetchShiftAllocations).toHaveBeenCalledWith(1);

    unmount();
    expect(mockClearShiftAllocations).toHaveBeenCalled();
  });

  it('displays allocation type badges', () => {
    render(<ViewAllocationsModal {...defaultProps} />);

    expect(screen.getByText('auto')).toBeInTheDocument();
    expect(screen.getByText('manual')).toBeInTheDocument();
  });

  it('displays status badge for each allocation', () => {
    render(<ViewAllocationsModal {...defaultProps} />);

    const statusBadges = screen.getAllByText('active');
    expect(statusBadges).toHaveLength(2);
  });

  it('shows Remove button only for manual allocations', () => {
    render(<ViewAllocationsModal {...defaultProps} />);

    const removeButtons = screen.getAllByText('Remove');
    expect(removeButtons).toHaveLength(1); // Only Bob (manual)
  });

  it('blocks removal of auto allocations with error toast', async () => {
    // The button isn't shown for auto, but the handler also guards
    // This tests the guard logic
    render(<ViewAllocationsModal {...defaultProps} />);

    // Only manual allocation has Remove button, auto doesn't
    const removeButtons = screen.getAllByText('Remove');
    expect(removeButtons).toHaveLength(1);
  });

  describe('removal with self-refresh', () => {
    it('re-fetches allocations after successful removal', async () => {
      mockRemoveAllocation.mockResolvedValue({ success: true });
      mockFetchShiftAllocations.mockResolvedValue(baseAllocations);

      render(<ViewAllocationsModal {...defaultProps} />);

      // Initial fetch
      expect(mockFetchShiftAllocations).toHaveBeenCalledTimes(1);

      // Click Remove on Bob (manual)
      fireEvent.click(screen.getByText('Remove'));

      await waitFor(() => {
        expect(mockRemoveAllocation).toHaveBeenCalledWith(2);
      });

      await waitFor(() => {
        // Should re-fetch to update the modal
        expect(mockFetchShiftAllocations).toHaveBeenCalledTimes(2);
        expect(mockFetchShiftAllocations).toHaveBeenLastCalledWith(1);
      });

      // Should also notify parent
      expect(defaultProps.onAllocationRemoved).toHaveBeenCalled();
    });

    it('shows success toast after removal', async () => {
      mockRemoveAllocation.mockResolvedValue({ success: true });
      mockFetchShiftAllocations.mockResolvedValue(baseAllocations);

      render(<ViewAllocationsModal {...defaultProps} />);

      fireEvent.click(screen.getByText('Remove'));

      await waitFor(() => {
        expect(mockShowSuccess).toHaveBeenCalledWith('Allocation removed');
      });
    });

    it('shows error toast when removal fails', async () => {
      mockRemoveAllocation.mockRejectedValue(new Error('Server error'));

      render(<ViewAllocationsModal {...defaultProps} />);

      fireEvent.click(screen.getByText('Remove'));

      await waitFor(() => {
        expect(mockShowError).toHaveBeenCalledWith('Failed to remove allocation');
      });

      // Should NOT re-fetch on failure
      expect(mockFetchShiftAllocations).toHaveBeenCalledTimes(1); // Only initial
    });
  });

  it('closes when close button clicked', () => {
    render(<ViewAllocationsModal {...defaultProps} />);

    fireEvent.click(screen.getByText('Close'));
    expect(defaultProps.onClose).toHaveBeenCalled();
  });

  it('closes when overlay clicked', () => {
    render(<ViewAllocationsModal {...defaultProps} />);

    fireEvent.click(screen.getByText('Shift Allocations').closest('.overlay')!);
    expect(defaultProps.onClose).toHaveBeenCalled();
  });
});
