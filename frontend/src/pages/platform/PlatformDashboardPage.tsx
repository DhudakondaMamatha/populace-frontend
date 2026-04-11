import { useEffect, useState } from 'react';
import { platformApi, PlatformAnalytics } from '../../api/platform.api';

export function PlatformDashboardPage() {
  const [analytics, setAnalytics] = useState<PlatformAnalytics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadAnalytics();
  }, []);

  async function loadAnalytics() {
    try {
      setIsLoading(true);
      const data = await platformApi.getAnalytics();
      setAnalytics(data);
    } catch {
      setError('Failed to load analytics');
    } finally {
      setIsLoading(false);
    }
  }

  if (isLoading) {
    return <div style={{ padding: '2rem' }}>Loading analytics...</div>;
  }

  if (error || !analytics) {
    return (
      <div style={{ padding: '2rem' }}>
        <p>{error || 'Failed to load analytics'}</p>
        <button onClick={loadAnalytics}>Retry</button>
      </div>
    );
  }

  return (
    <div style={{ padding: '0' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 600, marginBottom: '0.25rem' }}>Platform Dashboard</h1>
        <p style={{ color: '#6b7280' }}>Overview of all businesses on the platform</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '2rem' }}>
        <StatCard label="Total Businesses" value={analytics.totalBusinesses} />
        <StatCard label="Active Businesses" value={analytics.activeBusinesses} />
        <StatCard label="Total Users" value={analytics.totalUsers} />
        <StatCard label="Total Staff" value={analytics.totalStaff} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        <div style={{ background: 'white', borderRadius: '8px', padding: '1.5rem', border: '1px solid #e5e7eb' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem' }}>By Subscription Tier</h3>
          {Object.entries(analytics.businessesByTier).map(([tier, count]) => (
            <div key={tier} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid #f3f4f6' }}>
              <span style={{ textTransform: 'capitalize' }}>{tier}</span>
              <span style={{ fontWeight: 600 }}>{count}</span>
            </div>
          ))}
          {Object.keys(analytics.businessesByTier).length === 0 && (
            <p style={{ color: '#9ca3af' }}>No data</p>
          )}
        </div>

        <div style={{ background: 'white', borderRadius: '8px', padding: '1.5rem', border: '1px solid #e5e7eb' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem' }}>By Subscription Status</h3>
          {Object.entries(analytics.businessesByStatus).map(([status, count]) => (
            <div key={status} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid #f3f4f6' }}>
              <span style={{ textTransform: 'capitalize' }}>{status}</span>
              <span style={{ fontWeight: 600 }}>{count}</span>
            </div>
          ))}
          {Object.keys(analytics.businessesByStatus).length === 0 && (
            <p style={{ color: '#9ca3af' }}>No data</p>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div style={{ background: 'white', borderRadius: '8px', padding: '1.25rem', border: '1px solid #e5e7eb' }}>
      <div style={{ fontSize: '0.85rem', color: '#6b7280', marginBottom: '0.5rem' }}>{label}</div>
      <div style={{ fontSize: '1.75rem', fontWeight: 700 }}>{value}</div>
    </div>
  );
}
