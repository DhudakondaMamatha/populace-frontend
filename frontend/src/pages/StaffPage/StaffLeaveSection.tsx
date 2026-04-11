import { LeaveRequest, LeaveType } from '../../models/leave.types';
import { LeaveRequestCard } from './LeaveRequestCard';
import styles from './StaffDetailPanel.module.css';

interface StaffLeaveSectionProps {
  leaveRequests: LeaveRequest[];
  leaveTypes: LeaveType[];
  onAddLeave: () => void;
  onApprove: (id: number) => void;
  onReject: (id: number) => void;
  onCancel: (id: number) => void;
  showEdit: boolean;
  isProcessing?: boolean;
}

export function StaffLeaveSection({
  leaveRequests,
  onAddLeave,
  onApprove,
  onReject,
  onCancel,
  showEdit,
  isProcessing,
}: StaffLeaveSectionProps) {
  const pendingCount = leaveRequests.filter((r) => r.status === 'pending').length;
  const approvedUpcoming = leaveRequests.filter((r) => {
    if (r.status !== 'approved') return false;
    const endDate = new Date(r.endDate);
    return endDate >= new Date();
  });

  return (
    <section className={styles.section}>
      <div className={styles.sectionHeader}>
        <h3 className={styles.sectionTitle}>Leave Requests</h3>
        {showEdit && (
          <button className={styles.editButton} onClick={onAddLeave}>
            Add Leave
          </button>
        )}
      </div>

      {leaveRequests.length === 0 ? (
        <p className={styles.emptyText}>No leave requests</p>
      ) : (
        <>
          <div className={styles.leaveStats}>
            {pendingCount > 0 && (
              <span className={styles.leaveStat}>
                <span className={styles.leaveStatCount}>{pendingCount}</span> pending
              </span>
            )}
            {approvedUpcoming.length > 0 && (
              <span className={styles.leaveStat}>
                <span className={styles.leaveStatCount}>{approvedUpcoming.length}</span> upcoming
              </span>
            )}
          </div>
          <div className={styles.leaveRequestsList}>
            {leaveRequests.map((request) => (
              <LeaveRequestCard
                key={request.id}
                request={request}
                onApprove={onApprove}
                onReject={onReject}
                onCancel={onCancel}
                showActions={showEdit}
                isProcessing={isProcessing}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
