import { LeaveRequest } from '../../models/leave.types';
import styles from './StaffDetailPanel.module.css';

interface LeaveRequestCardProps {
  request: LeaveRequest;
  onApprove?: (id: number) => void;
  onReject?: (id: number) => void;
  onCancel?: (id: number) => void;
  showActions: boolean;
  isProcessing?: boolean;
}

export function LeaveRequestCard({
  request,
  onApprove,
  onReject,
  onCancel,
  showActions,
  isProcessing,
}: LeaveRequestCardProps) {
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const getStatusClass = (status: string) => {
    switch (status) {
      case 'approved':
        return styles.statusApproved;
      case 'rejected':
        return styles.statusRejected;
      case 'cancelled':
        return styles.statusCancelled;
      default:
        return styles.statusPending;
    }
  };

  const isPending = request.status === 'pending';
  const canCancel = request.status === 'pending' || request.status === 'approved';

  return (
    <div className={styles.leaveRequestCard}>
      <div className={styles.leaveRequestHeader}>
        <span
          className={styles.leaveTypeBadge}
          style={{ backgroundColor: request.leaveTypeName ? undefined : '#e5e7eb' }}
        >
          {request.leaveTypeName}
        </span>
        <span className={`${styles.statusBadge} ${getStatusClass(request.status)}`}>
          {request.status.toUpperCase()}
        </span>
      </div>
      <div className={styles.leaveRequestDates}>
        {formatDate(request.startDate)} - {formatDate(request.endDate)}
        <span className={styles.leaveDays}>({request.totalDays} days)</span>
      </div>
      {request.reason && (
        <div className={styles.leaveReason}>"{request.reason}"</div>
      )}
      {request.reviewedByName && (
        <div className={styles.leaveReviewInfo}>
          Reviewed by {request.reviewedByName}
          {request.reviewNotes && `: ${request.reviewNotes}`}
        </div>
      )}
      {showActions && (
        <div className={styles.leaveActions}>
          {isPending && onApprove && (
            <button
              className={styles.approveButton}
              onClick={() => onApprove(request.id)}
              disabled={isProcessing}
            >
              Approve
            </button>
          )}
          {isPending && onReject && (
            <button
              className={styles.rejectButton}
              onClick={() => onReject(request.id)}
              disabled={isProcessing}
            >
              Reject
            </button>
          )}
          {canCancel && onCancel && (
            <button
              className={styles.cancelButton}
              onClick={() => onCancel(request.id)}
              disabled={isProcessing}
            >
              Cancel
            </button>
          )}
        </div>
      )}
    </div>
  );
}
