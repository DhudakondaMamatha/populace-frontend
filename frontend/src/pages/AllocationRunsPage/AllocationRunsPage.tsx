import { useEffect } from 'react';
import { useAllocationRunStore } from '../../stores';
import { PageLoading } from '../../components/feedback/PageLoading';
import { ErrorMessage } from '../../components/feedback/ErrorMessage';
import { EmptyState } from '../../components/feedback/EmptyState';
import { RunStatus } from '../../models/allocationRun.types';
import styles from './AllocationRunsPage.module.css';

export function AllocationRunsPage() {
  const { runs, isLoading, error, fetchRuns, clearError } = useAllocationRunStore();

  useEffect(() => {
    fetchRuns();
  }, [fetchRuns]);

  if (isLoading && runs.length === 0) {
    return <PageLoading />;
  }

  if (error) {
    return (
      <ErrorMessage
        message={error}
        onRetry={() => {
          clearError();
          fetchRuns();
        }}
      />
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>Allocation Runs</h1>
        <p className={styles.subtitle}>View allocation processing history</p>
      </div>

      {runs.length === 0 ? (
        <EmptyState message="No allocation runs found" />
      ) : (
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Run ID</th>
                <th>Status</th>
                <th>Date Range</th>
                <th>Shifts</th>
                <th>Blocks</th>
                <th>Cover Up</th>
                <th>Backfills</th>
                <th>Completed</th>
              </tr>
            </thead>
            <tbody>
              {runs.map((run) => (
                <tr key={run.runId}>
                  <td className={styles.runId}>{run.runId}</td>
                  <td>
                    <span className={getStatusClass(run.status, styles)}>
                      {formatStatus(run.status)}
                    </span>
                  </td>
                  <td>
                    {run.dateRangeStart} - {run.dateRangeEnd}
                  </td>
                  <td>{run.totalShifts}</td>
                  <td>{run.blocksCreated}</td>
                  <td>{run.coverUpCount}</td>
                  <td>{run.breakBackfills}</td>
                  <td>{formatDateTime(run.completedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function formatStatus(status: RunStatus): string {
  switch (status) {
    case 'pending':
      return 'Pending';
    case 'processing':
      return 'Processing';
    case 'completed':
      return 'Completed';
    case 'failed':
      return 'Failed';
    case 'cancelled':
      return 'Cancelled';
    default:
      return status;
  }
}

function getStatusClass(status: RunStatus, styles: Record<string, string>): string {
  switch (status) {
    case 'pending':
      return styles.statusPending;
    case 'processing':
      return styles.statusProcessing;
    case 'completed':
      return styles.statusCompleted;
    case 'failed':
      return styles.statusFailed;
    case 'cancelled':
      return styles.statusCancelled;
    default:
      return '';
  }
}

function formatDateTime(dateTime: string | null): string {
  if (!dateTime) return '-';
  const date = new Date(dateTime);
  return date.toLocaleString();
}
