import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { platformApi, BusinessSummary } from '../../api/platform.api';

export function BusinessesPage() {
  const navigate = useNavigate();
  const [businesses, setBusinesses] = useState<BusinessSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    loadBusinesses();
  }, []);

  async function loadBusinesses() {
    try {
      setIsLoading(true);
      const data = await platformApi.getBusinesses();
      setBusinesses(data);
    } catch {
      setError('Failed to load businesses');
    } finally {
      setIsLoading(false);
    }
  }

  const filtered = businesses.filter((b) =>
    b.name.toLowerCase().includes(search.toLowerCase()) ||
    b.email.toLowerCase().includes(search.toLowerCase())
  );

  if (isLoading) {
    return <div style={{ padding: '2rem' }}>Loading businesses...</div>;
  }

  if (error) {
    return (
      <div style={{ padding: '2rem' }}>
        <p>{error}</p>
        <button onClick={loadBusinesses}>Retry</button>
      </div>
    );
  }

  return (
    <div>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 600, marginBottom: '0.25rem' }}>Businesses</h1>
        <p style={{ color: '#6b7280' }}>Manage all businesses on the platform</p>
      </div>

      <div style={{ marginBottom: '1rem' }}>
        <input
          type="text"
          placeholder="Search businesses..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            padding: '0.5rem 1rem',
            border: '1px solid #d1d5db',
            borderRadius: '6px',
            width: '300px',
            fontSize: '0.9rem',
          }}
        />
      </div>

      <div style={{ background: 'white', borderRadius: '8px', border: '1px solid #e5e7eb', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
          <thead>
            <tr style={{ background: '#f9fafb', borderBottom: '1px solid #e5e7eb' }}>
              <th style={thStyle}>Name</th>
              <th style={thStyle}>Email</th>
              <th style={thStyle}>Tier</th>
              <th style={thStyle}>Status</th>
              <th style={thStyle}>Users</th>
              <th style={thStyle}>Staff</th>
              <th style={thStyle}>Sites</th>
              <th style={thStyle}>Active</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((b) => (
              <tr
                key={b.id}
                onClick={() => navigate(`/platform/businesses/${b.id}`)}
                style={{ borderBottom: '1px solid #f3f4f6', cursor: 'pointer' }}
                onMouseEnter={(e) => (e.currentTarget.style.background = '#f9fafb')}
                onMouseLeave={(e) => (e.currentTarget.style.background = '')}
              >
                <td style={tdStyle}><strong>{b.name}</strong></td>
                <td style={tdStyle}>{b.email}</td>
                <td style={tdStyle}><span style={{ textTransform: 'capitalize' }}>{b.subscriptionTier}</span></td>
                <td style={tdStyle}><StatusBadge status={b.subscriptionStatus} /></td>
                <td style={tdStyle}>{b.userCount}</td>
                <td style={tdStyle}>{b.staffCount}</td>
                <td style={tdStyle}>{b.siteCount}</td>
                <td style={tdStyle}>{b.active ? 'Yes' : 'No'}</td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={8} style={{ ...tdStyle, textAlign: 'center', color: '#9ca3af' }}>
                  No businesses found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, { bg: string; text: string }> = {
    active: { bg: '#dcfce7', text: '#166534' },
    trial: { bg: '#dbeafe', text: '#1e40af' },
    suspended: { bg: '#fef3c7', text: '#92400e' },
    cancelled: { bg: '#fee2e2', text: '#991b1b' },
  };
  const c = colors[status] || { bg: '#f3f4f6', text: '#374151' };

  return (
    <span style={{
      padding: '2px 8px',
      borderRadius: '9999px',
      fontSize: '0.8rem',
      fontWeight: 500,
      background: c.bg,
      color: c.text,
      textTransform: 'capitalize',
    }}>
      {status}
    </span>
  );
}

const thStyle: React.CSSProperties = {
  textAlign: 'left',
  padding: '0.75rem 1rem',
  fontWeight: 600,
  fontSize: '0.8rem',
  textTransform: 'uppercase',
  color: '#6b7280',
  letterSpacing: '0.05em',
};

const tdStyle: React.CSSProperties = {
  padding: '0.75rem 1rem',
};
