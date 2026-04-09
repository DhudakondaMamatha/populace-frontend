export type LeaveRequestStatus = 'pending' | 'approved' | 'rejected' | 'cancelled';

export interface LeaveType {
  id: number;
  name: string;
  code: string;
  paid: boolean;
  requiresApproval: boolean;
  minNoticeDays: number;
  color: string | null;
}

export interface LeaveRequest {
  id: number;
  staffId: number;
  staffName: string;
  leaveTypeId: number;
  leaveTypeName: string;
  startDate: string;
  endDate: string;
  totalDays: number;
  reason: string | null;
  status: LeaveRequestStatus;
  reviewedByName: string | null;
  reviewedAt: string | null;
  reviewNotes: string | null;
  createdAt: string;
}

export interface LeaveRequestCreate {
  staffId: number;
  leaveTypeId: number;
  startDate: string;
  endDate: string;
  totalDays?: number;
  reason?: string;
}
