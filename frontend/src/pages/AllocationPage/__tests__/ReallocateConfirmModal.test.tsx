import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ReallocateConfirmModal } from '../components/ReallocateConfirmModal';

const mockReallocateShift = vi.fn();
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

function setupStore(overrides: Partial<typeof mockStoreState> = {}) {
  mockStoreState = {
    reallocateShift: mockReallocateShift,
    isReallocating: false,
    ...overrides,
  };
}

describe('ReallocateConfirmModal', () => {
  const defaultProps = {
    shiftId: 42,
    onClose: vi.fn(),
    onComplete: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    setupStore();
  });

  it('shows confirmation dialog with warnings', () => {
    render(<ReallocateConfirmModal {...defaultProps} />);

    expect(screen.getByText('Confirm Reallocation')).toBeInTheDocument();
    expect(screen.getByText(/remove all/i)).toBeInTheDocument();
    expect(screen.getByText(/AUTO/)).toBeInTheDocument();
    expect(screen.getByText(/MANUAL/)).toBeInTheDocument();
    expect(screen.getByText(/preserved/i)).toBeInTheDocument();
  });

  it('shows Reallocate and Cancel buttons', () => {
    render(<ReallocateConfirmModal {...defaultProps} />);

    expect(screen.getByText('Reallocate')).toBeInTheDocument();
    expect(screen.getByText('Cancel')).toBeInTheDocument();
  });

  it('calls reallocateShift on confirm', async () => {
    mockReallocateShift.mockResolvedValue({
      shiftId: 42,
      removedAutoAllocations: 3,
      manualAllocationsPreserved: 1,
      newAutoAllocations: 4,
      totalAllocations: 5,
      staffRequired: 5,
      status: 'filled',
    });

    render(<ReallocateConfirmModal {...defaultProps} />);

    fireEvent.click(screen.getByText('Reallocate'));

    await waitFor(() => {
      expect(mockReallocateShift).toHaveBeenCalledWith(42);
    });

    await waitFor(() => {
      expect(mockShowSuccess).toHaveBeenCalledWith('Shift reallocated successfully');
    });
  });

  it('shows results after successful reallocation', async () => {
    mockReallocateShift.mockResolvedValue({
      shiftId: 42,
      removedAutoAllocations: 3,
      manualAllocationsPreserved: 1,
      newAutoAllocations: 4,
      totalAllocations: 5,
      staffRequired: 5,
      status: 'filled',
    });

    render(<ReallocateConfirmModal {...defaultProps} />);

    fireEvent.click(screen.getByText('Reallocate'));

    await waitFor(() => {
      expect(screen.getByText('Reallocation Complete')).toBeInTheDocument();
      expect(screen.getByText('3')).toBeInTheDocument(); // removed
      expect(screen.getByText('1')).toBeInTheDocument(); // preserved
      expect(screen.getByText('4')).toBeInTheDocument(); // new
    });
  });

  it('shows error toast on failure', async () => {
    mockReallocateShift.mockRejectedValue(new Error('Server error'));

    render(<ReallocateConfirmModal {...defaultProps} />);

    fireEvent.click(screen.getByText('Reallocate'));

    await waitFor(() => {
      expect(mockShowError).toHaveBeenCalledWith('Failed to reallocate shift');
    });
  });

  it('calls onComplete and onClose when Done clicked', async () => {
    mockReallocateShift.mockResolvedValue({
      shiftId: 42,
      removedAutoAllocations: 2,
      manualAllocationsPreserved: 0,
      newAutoAllocations: 3,
      totalAllocations: 3,
      staffRequired: 3,
      status: 'filled',
    });

    render(<ReallocateConfirmModal {...defaultProps} />);

    fireEvent.click(screen.getByText('Reallocate'));

    await waitFor(() => {
      expect(screen.getByText('Done')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Done'));

    expect(defaultProps.onComplete).toHaveBeenCalled();
    expect(defaultProps.onClose).toHaveBeenCalled();
  });

  it('closes on Cancel click', () => {
    render(<ReallocateConfirmModal {...defaultProps} />);

    fireEvent.click(screen.getByText('Cancel'));
    expect(defaultProps.onClose).toHaveBeenCalled();
  });

  describe('double-submit prevention', () => {
    it('prevents double-click on Reallocate', async () => {
      let resolvePromise: (value: unknown) => void;
      mockReallocateShift.mockImplementation(
        () => new Promise((resolve) => { resolvePromise = resolve; })
      );

      render(<ReallocateConfirmModal {...defaultProps} />);

      const btn = screen.getByText('Reallocate');
      fireEvent.click(btn);
      fireEvent.click(btn); // second click should be blocked

      expect(mockReallocateShift).toHaveBeenCalledTimes(1);

      resolvePromise!({
        shiftId: 42, removedAutoAllocations: 0,
        manualAllocationsPreserved: 0, newAutoAllocations: 0,
        totalAllocations: 0, staffRequired: 0, status: 'open',
      });
    });

    it('disables button while reallocating', () => {
      setupStore({ isReallocating: true });
      render(<ReallocateConfirmModal {...defaultProps} />);

      expect(screen.getByText('Reallocating...')).toBeDisabled();
    });
  });
});
