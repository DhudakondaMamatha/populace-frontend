import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ManualAllocationModal } from '../ManualAllocationModal';
import type { EligibleStaffResponse } from '../../../models/allocation.types';

// Mock stores
const mockFetchEligibleStaff = vi.fn();
const mockCreateManualAllocation = vi.fn();
const mockRemoveAllocation = vi.fn();
const mockClearEligibleStaff = vi.fn();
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

const baseEligibleData: EligibleStaffResponse = {
  shiftId: 1,
  shiftDetails: {
    siteName: 'Site A',
    roleName: 'Guard',
    shiftDate: '2024-03-10',
    startTime: '08:00',
    endTime: '16:00',
    staffRequired: 3,
    staffAllocated: 2,
    remainingSlots: 1,
  },
  alreadyAllocated: [
    { allocationId: 100, staffId: 10, staffName: 'Alice Auto', allocationType: 'auto', status: 'active' },
    { allocationId: 101, staffId: 11, staffName: 'Bob Manual', allocationType: 'manual', status: 'active' },
  ],
  eligibleStaff: [
    { staffId: 20, staffName: 'Charlie', score: 100, fullyEligible: true, softViolations: [] },
    {
      staffId: 21,
      staffName: 'Diana',
      score: 80,
      fullyEligible: false,
      softViolations: [
        { code: 'EXCEEDS_TARGET', message: 'Over monthly target', actualValue: 170, limitValue: 164 },
      ],
    },
  ],
  ineligibleStaff: [
    { staffId: 30, staffName: 'Eve', reason: 'On approved leave' },
  ],
};

function setupStore(overrides: Partial<typeof mockStoreState> = {}) {
  mockStoreState = {
    eligibleStaff: baseEligibleData,
    isLoadingEligible: false,
    isLoading: false,
    fetchEligibleStaff: mockFetchEligibleStaff,
    createManualAllocation: mockCreateManualAllocation,
    removeAllocation: mockRemoveAllocation,
    clearEligibleStaff: mockClearEligibleStaff,
    ...overrides,
  };
}

describe('ManualAllocationModal', () => {
  const defaultProps = {
    shiftId: 1,
    onClose: vi.fn(),
    onAllocationComplete: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    setupStore();
  });

  it('renders shift details correctly', () => {
    render(<ManualAllocationModal {...defaultProps} />);

    expect(screen.getByText('Site A')).toBeInTheDocument();
    expect(screen.getByText('Guard')).toBeInTheDocument();
    expect(screen.getByText('2024-03-10')).toBeInTheDocument();
    expect(screen.getByText('08:00 - 16:00')).toBeInTheDocument();
  });

  it('shows loading state when fetching eligible staff', () => {
    setupStore({ isLoadingEligible: true });
    render(<ManualAllocationModal {...defaultProps} />);

    expect(screen.getByText('Loading eligible staff...')).toBeInTheDocument();
  });

  it('shows error state when no eligible data', () => {
    setupStore({ eligibleStaff: null });
    render(<ManualAllocationModal {...defaultProps} />);

    expect(screen.getByText('Failed to load shift data')).toBeInTheDocument();
  });

  it('fetches eligible staff on mount and clears on unmount', () => {
    const { unmount } = render(<ManualAllocationModal {...defaultProps} />);

    expect(mockFetchEligibleStaff).toHaveBeenCalledWith(1);

    unmount();
    expect(mockClearEligibleStaff).toHaveBeenCalled();
  });

  it('displays already allocated staff with type badges', () => {
    render(<ManualAllocationModal {...defaultProps} />);

    expect(screen.getByText('Already Allocated (2)')).toBeInTheDocument();
    expect(screen.getByText('Alice Auto')).toBeInTheDocument();
    expect(screen.getByText('Bob Manual')).toBeInTheDocument();
  });

  it('shows Remove button only for manual allocations', () => {
    render(<ManualAllocationModal {...defaultProps} />);

    const removeButtons = screen.getAllByText('Remove');
    // Only Bob Manual should have a remove button, Alice Auto should not
    expect(removeButtons).toHaveLength(1);
  });

  it('displays eligible staff with scores', () => {
    render(<ManualAllocationModal {...defaultProps} />);

    expect(screen.getByText('Charlie')).toBeInTheDocument();
    expect(screen.getByText('Score: 100')).toBeInTheDocument();
    expect(screen.getByText('Diana')).toBeInTheDocument();
    expect(screen.getByText('Score: 80')).toBeInTheDocument();
  });

  it('displays ineligible staff with reasons', () => {
    render(<ManualAllocationModal {...defaultProps} />);

    expect(screen.getByText('Eve')).toBeInTheDocument();
    expect(screen.getByText('On approved leave')).toBeInTheDocument();
  });

  it('shows soft violation badges for staff with warnings', () => {
    render(<ManualAllocationModal {...defaultProps} />);

    expect(screen.getByText('EXCEEDS_TARGET')).toBeInTheDocument();
  });

  describe('dynamic remaining slots', () => {
    it('computes remaining slots from staffRequired minus active allocated', () => {
      render(<ManualAllocationModal {...defaultProps} />);

      // staffRequired=3, alreadyAllocated=2, so remaining = 1
      expect(screen.getByText('1')).toBeInTheDocument();
    });

    it('updates remaining slots after removing an allocation', async () => {
      mockRemoveAllocation.mockResolvedValue({ success: true });
      render(<ManualAllocationModal {...defaultProps} />);

      // Initially remaining = 1 (3 required - 2 allocated)
      const remainingSlotsValue = screen.getByText('Remaining Slots').nextElementSibling;
      expect(remainingSlotsValue).toHaveTextContent('1');

      // Remove Bob Manual
      fireEvent.click(screen.getByText('Remove'));

      await waitFor(() => {
        expect(mockRemoveAllocation).toHaveBeenCalledWith(101);
      });

      await waitFor(() => {
        // After removal: 3 required - 1 active = 2 remaining
        expect(remainingSlotsValue).toHaveTextContent('2');
      });
    });

    it('removes staff from allocated list without full refetch', async () => {
      mockRemoveAllocation.mockResolvedValue({ success: true });
      render(<ManualAllocationModal {...defaultProps} />);

      expect(screen.getByText('Already Allocated (2)')).toBeInTheDocument();

      fireEvent.click(screen.getByText('Remove'));

      await waitFor(() => {
        expect(screen.getByText('Already Allocated (1)')).toBeInTheDocument();
      });

      // Should NOT have re-fetched eligible staff (no flicker)
      expect(mockFetchEligibleStaff).toHaveBeenCalledTimes(1); // Only initial mount
    });

    it('blocks removal of auto allocations', async () => {
      // Render with only auto allocations to verify the guard
      const autoOnly: EligibleStaffResponse = {
        ...baseEligibleData,
        alreadyAllocated: [
          { allocationId: 100, staffId: 10, staffName: 'Alice Auto', allocationType: 'auto', status: 'active' },
        ],
      };
      setupStore({ eligibleStaff: autoOnly });
      render(<ManualAllocationModal {...defaultProps} />);

      // No Remove buttons should exist for auto allocations
      expect(screen.queryByText('Remove')).not.toBeInTheDocument();
    });
  });

  describe('override flow', () => {
    it('shows override form when selecting staff with soft violations', () => {
      render(<ManualAllocationModal {...defaultProps} />);

      fireEvent.click(screen.getByText('Diana'));

      expect(screen.getByText('Override Required')).toBeInTheDocument();
      expect(screen.getByText('Over monthly target')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('Enter reason for override...')).toBeInTheDocument();
    });

    it('hides eligible staff section when override form is shown', () => {
      render(<ManualAllocationModal {...defaultProps} />);

      fireEvent.click(screen.getByText('Diana'));

      // Eligible Staff section should be hidden during override
      expect(screen.queryByText('Eligible Staff (2)')).not.toBeInTheDocument();
    });

    it('requires override reason before confirming', async () => {
      render(<ManualAllocationModal {...defaultProps} />);

      fireEvent.click(screen.getByText('Diana'));

      // Confirm Override button should be disabled with empty reason
      const confirmBtn = screen.getByText('Confirm Override');
      expect(confirmBtn).toBeDisabled();
    });

    it('enables confirm when reason is provided', () => {
      render(<ManualAllocationModal {...defaultProps} />);

      fireEvent.click(screen.getByText('Diana'));

      const textarea = screen.getByPlaceholderText('Enter reason for override...');
      fireEvent.change(textarea, { target: { value: 'Manager approved' } });

      const confirmBtn = screen.getByText('Confirm Override');
      expect(confirmBtn).not.toBeDisabled();
    });

    it('cancels override and returns to staff list', () => {
      render(<ManualAllocationModal {...defaultProps} />);

      fireEvent.click(screen.getByText('Diana'));
      expect(screen.getByText('Override Required')).toBeInTheDocument();

      fireEvent.click(screen.getByText('Cancel'));

      // Should show eligible staff section again
      expect(screen.getByText('Eligible Staff (2)')).toBeInTheDocument();
    });

    it('sends forceOverride with reason for staff with violations', async () => {
      mockCreateManualAllocation.mockResolvedValue({
        success: true,
        allocationId: 200,
        shiftId: 1,
        staffId: 21,
        staffName: 'Diana',
        hourlyRate: 25,
        estimatedCost: 200,
        overrideApplied: true,
        overrideReason: 'Manager approved',
        overrideConstraints: ['EXCEEDS_TARGET'],
      });

      render(<ManualAllocationModal {...defaultProps} />);

      fireEvent.click(screen.getByText('Diana'));

      const textarea = screen.getByPlaceholderText('Enter reason for override...');
      fireEvent.change(textarea, { target: { value: 'Manager approved' } });

      fireEvent.click(screen.getByText('Confirm Override'));

      await waitFor(() => {
        expect(mockCreateManualAllocation).toHaveBeenCalledWith({
          shiftId: 1,
          staffId: 21,
          forceOverride: true,
          overrideReason: 'Manager approved',
        });
      });
    });
  });

  describe('normal allocation flow', () => {
    it('selects fully eligible staff and shows confirm button', () => {
      render(<ManualAllocationModal {...defaultProps} />);

      fireEvent.click(screen.getByText('Charlie'));

      expect(screen.getByText('Allocate Selected')).toBeInTheDocument();
    });

    it('sends allocation without override for fully eligible staff', async () => {
      mockCreateManualAllocation.mockResolvedValue({
        success: true,
        allocationId: 200,
        shiftId: 1,
        staffId: 20,
        staffName: 'Charlie',
        hourlyRate: 20,
        estimatedCost: 160,
        overrideApplied: false,
        overrideReason: null,
        overrideConstraints: null,
      });

      render(<ManualAllocationModal {...defaultProps} />);

      fireEvent.click(screen.getByText('Charlie'));
      fireEvent.click(screen.getByText('Allocate Selected'));

      await waitFor(() => {
        expect(mockCreateManualAllocation).toHaveBeenCalledWith({
          shiftId: 1,
          staffId: 20,
          forceOverride: false,
          overrideReason: undefined,
        });
      });

      await waitFor(() => {
        expect(mockShowSuccess).toHaveBeenCalledWith('Staff allocated successfully');
        expect(defaultProps.onAllocationComplete).toHaveBeenCalled();
      });
    });

    it('shows error toast on allocation failure', async () => {
      mockCreateManualAllocation.mockRejectedValue(new Error('Server error'));

      render(<ManualAllocationModal {...defaultProps} />);

      fireEvent.click(screen.getByText('Charlie'));
      fireEvent.click(screen.getByText('Allocate Selected'));

      await waitFor(() => {
        expect(mockShowError).toHaveBeenCalledWith('Failed to allocate staff');
      });
    });
  });

  describe('when shift is fully allocated', () => {
    it('hides eligible staff section when no remaining slots', () => {
      const fullShift: EligibleStaffResponse = {
        ...baseEligibleData,
        shiftDetails: { ...baseEligibleData.shiftDetails, staffRequired: 2, staffAllocated: 2, remainingSlots: 0 },
      };
      setupStore({ eligibleStaff: fullShift });
      render(<ManualAllocationModal {...defaultProps} />);

      expect(screen.queryByText('Eligible Staff (2)')).not.toBeInTheDocument();
    });
  });
});
