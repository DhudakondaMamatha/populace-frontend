import { useEffect, useState } from 'react';
import { dashboardApi, DashboardSummary } from '../api/dashboard.api';
import styles from './DashboardPage.module.css';

export function DashboardPage() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadDashboardSummary();
  }, []);

  async function loadDashboardSummary() {
    try {
      setIsLoading(true);
      setError(null);
      const data = await dashboardApi.getSummary();
      setSummary(data);
    } catch (err) {
      setError('Failed to load dashboard data');
      console.error('Dashboard load error:', err);
    } finally {
      setIsLoading(false);
    }
  }

  if (isLoading) {
    return (
      <div className={styles.page}>
        <h1 className={styles.title}>Dashboard</h1>
        <p className={styles.subtitle}>Loading...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.page}>
        <h1 className={styles.title}>Dashboard</h1>
        <p className={styles.error}>{error}</p>
        <button onClick={loadDashboardSummary} className={styles.retryButton}>
          Retry
        </button>
      </div>
    );
  }

  const currentMonth = new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Dashboard</h1>
      <p className={styles.subtitle}>Workforce scheduling overview — {currentMonth}</p>

      <div className={styles.grid}>
        <div className={styles.card}>
          <h3>Sites</h3>
          <p className={styles.metric}>{summary?.totalSites ?? 0}</p>
          <span className={styles.label}>Active locations</span>
        </div>

        <div className={styles.card}>
          <h3>Staff</h3>
          <p className={styles.metric}>{summary?.totalStaff ?? 0}</p>
          <span className={styles.label}>Active members</span>
        </div>

        <div className={styles.card}>
          <h3>Shifts Today</h3>
          <p className={styles.metric}>{summary?.totalShiftsToday ?? 0}</p>
          <span className={styles.label}>Scheduled</span>
        </div>

        <div className={styles.card}>
          <h3>Unallocated</h3>
          <p className={styles.metric}>{summary?.totalUnallocatedShifts ?? 0}</p>
          <span className={styles.label}>Pending allocation</span>
        </div>
      </div>
    </div>
  );
}
