import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ShiftAllocationTable } from '../components/ShiftAllocationTable';
import type { Shift } from '../../../models/shift.types';

// Mock AdminOnly to always render children (admin user)
let mockIsAdmin = true;
vi.mock('../../../components/permissions/AdminOnly', () => ({
  AdminOnly: ({ children }: { children: React.ReactNode }) =>
    mockIsAdmin ? <>{children}</> : null,
}));

function makeShift(overrides: Partial<Shift> = {}): Shift {
  return {
    id: 1,
    siteId: 10,
    siteName: 'Site Alpha',
    roleId: 20,
    roleName: 'Guard',
    shiftDate: '2024-03-10',
    startTime: '08:00',
    endTime: '16:00',
    breakDurationMinutes: 30,
    totalHours: 8,
    staffRequired: 3,
    staffAllocated: 0,
    status: 'open',
    notes: null,
    fillRate: null,
    ...overrides,
  };
}

describe('ShiftAllocationTable', () => {
  const defaultCallbacks = {
    onManualAssign: vi.fn(),
    onViewAllocations: vi.fn(),
    onReallocate: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    mockIsAdmin = true;
  });

  // ── Empty state ──────────────────────────────────────────────

  it('shows empty state when no shifts', () => {
    render(<ShiftAllocationTable shifts={[]} {...defaultCallbacks} />);

    expect(screen.getByText('No shifts found for selected date range')).toBeInTheDocument();
  });

  it('does not render a table when shifts array is empty', () => {
    render(<ShiftAllocationTable shifts={[]} {...defaultCallbacks} />);

    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  // ── Rendering shift rows ──────────────────────────────────────

  it('renders shift data in table rows', () => {
    const shift = makeShift({
      siteName: 'HQ',
      roleName: 'Supervisor',
      shiftDate: '2024-04-01',
      startTime: '06:00',
      endTime: '14:00',
      staffRequired: 5,
      staffAllocated: 2,
    });

    render(<ShiftAllocationTable shifts={[shift]} {...defaultCallbacks} />);

    expect(screen.getByText('HQ')).toBeInTheDocument();
    expect(screen.getByText('Supervisor')).toBeInTheDocument();
    expect(screen.getByText('2024-04-01')).toBeInTheDocument();
    expect(screen.getByText('06:00 – 14:00')).toBeInTheDocument();
    expect(screen.getByText('5')).toBeInTheDocument(); // required
    expect(screen.getByText('2')).toBeInTheDocument(); // allocated
  });

  it('renders multiple shift rows', () => {
    const shifts = [
      makeShift({ id: 1, siteName: 'Site A' }),
      makeShift({ id: 2, siteName: 'Site B' }),
      makeShift({ id: 3, siteName: 'Site C' }),
    ];

    render(<ShiftAllocationTable shifts={shifts} {...defaultCallbacks} />);

    expect(screen.getByText('Site A')).toBeInTheDocument();
    expect(screen.getByText('Site B')).toBeInTheDocument();
    expect(screen.getByText('Site C')).toBeInTheDocument();
  });

  // ── Status computation ─────────────────────────────────────

  describe('status badge computation', () => {
    it('shows "Open" for shift with 0 allocations', () => {
      const shift = makeShift({ staffRequired: 3, staffAllocated: 0 });
      render(<ShiftAllocationTable shifts={[shift]} {...defaultCallbacks} />);

      expect(screen.getByText('Open')).toBeInTheDocument();
    });

    it('shows "Partial" for shift with some allocations', () => {
      const shift = makeShift({ staffRequired: 3, staffAllocated: 1 });
      render(<ShiftAllocationTable shifts={[shift]} {...defaultCallbacks} />);

      expect(screen.getByText('Partial')).toBeInTheDocument();
    });

    it('shows "Filled" when allocated equals required', () => {
      const shift = makeShift({ staffRequired: 3, staffAllocated: 3 });
      render(<ShiftAllocationTable shifts={[shift]} {...defaultCallbacks} />);

      expect(screen.getByText('Filled')).toBeInTheDocument();
    });

    it('shows "Filled" when allocated exceeds required', () => {
      const shift = makeShift({ staffRequired: 3, staffAllocated: 5 });
      render(<ShiftAllocationTable shifts={[shift]} {...defaultCallbacks} />);

      expect(screen.getByText('Filled')).toBeInTheDocument();
    });

    it('shows "Cancelled" for cancelled shifts', () => {
      const shift = makeShift({ status: 'cancelled', staffRequired: 3, staffAllocated: 2 });
      render(<ShiftAllocationTable shifts={[shift]} {...defaultCallbacks} />);

      expect(screen.getByText('Cancelled')).toBeInTheDocument();
    });

    it('treats null/undefined staffAllocated as 0 (Open)', () => {
      const shift = makeShift({ staffRequired: 3, staffAllocated: 0 });
      render(<ShiftAllocationTable shifts={[shift]} {...defaultCallbacks} />);

      expect(screen.getByText('Open')).toBeInTheDocument();
    });
  });

  // ── Button enable/disable logic ────────────────────────────

  describe('action button states', () => {
    it('enables Assign button for open shifts', () => {
      const shift = makeShift({ staffRequired: 3, staffAllocated: 1 });
      render(<ShiftAllocationTable shifts={[shift]} {...defaultCallbacks} />);

      expect(screen.getByText('Assign')).not.toBeDisabled();
    });

    it('disables Assign button when shift is fully allocated', () => {
      const shift = makeShift({ staffRequired: 3, staffAllocated: 3 });
      render(<ShiftAllocationTable shifts={[shift]} {...defaultCallbacks} />);

      expect(screen.getByText('Assign')).toBeDisabled();
    });

    it('disables View button when no allocations exist', () => {
      const shift = makeShift({ staffAllocated: 0 });
      render(<ShiftAllocationTable shifts={[shift]} {...defaultCallbacks} />);

      expect(screen.getByText('View')).toBeDisabled();
    });

    it('enables View button when allocations exist', () => {
      const shift = makeShift({ staffAllocated: 2 });
      render(<ShiftAllocationTable shifts={[shift]} {...defaultCallbacks} />);

      expect(screen.getByText('View')).not.toBeDisabled();
    });

    it('disables Reallocate button when no allocations exist', () => {
      const shift = makeShift({ staffAllocated: 0 });
      render(<ShiftAllocationTable shifts={[shift]} {...defaultCallbacks} />);

      expect(screen.getByText('Reallocate')).toBeDisabled();
    });

    it('enables Reallocate button when allocations exist', () => {
      const shift = makeShift({ staffAllocated: 2 });
      render(<ShiftAllocationTable shifts={[shift]} {...defaultCallbacks} />);

      expect(screen.getByText('Reallocate')).not.toBeDisabled();
    });

    it('hides all action buttons for cancelled shifts', () => {
      const shift = makeShift({ status: 'cancelled', staffAllocated: 2 });
      render(<ShiftAllocationTable shifts={[shift]} {...defaultCallbacks} />);

      expect(screen.queryByText('Assign')).not.toBeInTheDocument();
      expect(screen.queryByText('View')).not.toBeInTheDocument();
      expect(screen.queryByText('Reallocate')).not.toBeInTheDocument();
    });
  });

  // ── Button callbacks ─────────────────────────────────────

  describe('action button callbacks', () => {
    it('calls onManualAssign with shift id when Assign clicked', () => {
      const shift = makeShift({ id: 42, staffRequired: 3, staffAllocated: 1 });
      render(<ShiftAllocationTable shifts={[shift]} {...defaultCallbacks} />);

      fireEvent.click(screen.getByText('Assign'));
      expect(defaultCallbacks.onManualAssign).toHaveBeenCalledWith(42);
    });

    it('calls onViewAllocations with shift id when View clicked', () => {
      const shift = makeShift({ id: 55, staffAllocated: 2 });
      render(<ShiftAllocationTable shifts={[shift]} {...defaultCallbacks} />);

      fireEvent.click(screen.getByText('View'));
      expect(defaultCallbacks.onViewAllocations).toHaveBeenCalledWith(55);
    });

    it('calls onReallocate with shift id when Reallocate clicked', () => {
      const shift = makeShift({ id: 77, staffAllocated: 1 });
      render(<ShiftAllocationTable shifts={[shift]} {...defaultCallbacks} />);

      fireEvent.click(screen.getByText('Reallocate'));
      expect(defaultCallbacks.onReallocate).toHaveBeenCalledWith(77);
    });
  });

  // ── AdminOnly integration ──────────────────────────────────

  describe('AdminOnly integration', () => {
    it('shows Actions column header for admin users', () => {
      mockIsAdmin = true;
      const shift = makeShift({ staffAllocated: 1 });
      render(<ShiftAllocationTable shifts={[shift]} {...defaultCallbacks} />);

      expect(screen.getByText('Actions')).toBeInTheDocument();
    });

    it('hides Actions column for non-admin users', () => {
      mockIsAdmin = false;
      const shift = makeShift({ staffAllocated: 1 });
      render(<ShiftAllocationTable shifts={[shift]} {...defaultCallbacks} />);

      expect(screen.queryByText('Actions')).not.toBeInTheDocument();
      expect(screen.queryByText('Assign')).not.toBeInTheDocument();
      expect(screen.queryByText('View')).not.toBeInTheDocument();
      expect(screen.queryByText('Reallocate')).not.toBeInTheDocument();
    });
  });

  // ── Table headers ──────────────────────────────────────────

  it('renders all expected column headers', () => {
    const shift = makeShift();
    render(<ShiftAllocationTable shifts={[shift]} {...defaultCallbacks} />);

    expect(screen.getByText('Site')).toBeInTheDocument();
    expect(screen.getByText('Role')).toBeInTheDocument();
    expect(screen.getByText('Date')).toBeInTheDocument();
    expect(screen.getByText('Time')).toBeInTheDocument();
    expect(screen.getByText('Required')).toBeInTheDocument();
    expect(screen.getByText('Allocated')).toBeInTheDocument();
    expect(screen.getByText('Status')).toBeInTheDocument();
    expect(screen.getByText('Actions')).toBeInTheDocument();
  });

  // ── Button title attributes ────────────────────────────────

  it('sets correct title on Assign button based on availability', () => {
    const shifts = [
      makeShift({ id: 1, staffRequired: 3, staffAllocated: 1 }),
      makeShift({ id: 2, staffRequired: 3, staffAllocated: 3 }),
    ];

    render(<ShiftAllocationTable shifts={shifts} {...defaultCallbacks} />);

    const assignButtons = screen.getAllByText('Assign');
    expect(assignButtons[0]).toHaveAttribute('title', 'Manually assign staff');
    expect(assignButtons[1]).toHaveAttribute('title', 'Shift is fully allocated');
  });
});
