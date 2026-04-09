import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { platformApi, BusinessDetail, BusinessUser } from '../../api/platform.api';
import { useAuthStore } from '../../stores';

export function BusinessDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { startImpersonation, checkAuth } = useAuthStore();
  const [business, setBusiness] = useState<BusinessDetail | null>(null);
  const [users, setUsers] = useState<BusinessUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingSubscription, setEditingSubscription] = useState(false);
  const [tier, setTier] = useState('');
  const [status, setStatus] = useState('');

  useEffect(() => {
    if (id) {
      loadBusiness(Number(id));
      loadUsers(Number(id));
    }
  }, [id]);

  async function loadBusiness(businessId: number) {
    try {
      setIsLoading(true);
      const data = await platformApi.getBusinessDetail(businessId);
      setBusiness(data);
      setTier(data.subscriptionTier);
      setStatus(data.subscriptionStatus);
    } catch {
      setError('Failed to load business');
    } finally {
      setIsLoading(false);
    }
  }

  async function loadUsers(businessId: number) {
    try {
      const data = await platformApi.getBusinessUsers(businessId);
      setUsers(data);
    } catch {
      // Non-critical
    }
  }

  async function handleSaveSubscription() {
    if (!id) return;
    try {
      const updated = await platformApi.updateSubscription(Number(id), { tier, status });
      setBusiness(updated);
      setEditingSubscription(false);
    } catch {
      alert('Failed to update subscription');
    }
  }

  async function handleToggleStatus() {
    if (!id || !business) return;
    const newActive = !business.active;
    if (!newActive && !confirm('Are you sure you want to deactivate this business?')) return;
    try {
      const updated = await platformApi.updateBusinessStatus(Number(id), { active: newActive });
      setBusiness(updated);
    } catch {
      alert('Failed to update business status');
    }
  }

  async function handleImpersonate() {
    if (!id) return;
    try {
      const result = await platformApi.impersonate(Number(id));
      startImpersonation(result.token, result.businessId, result.businessName);
      await checkAuth();
      navigate('/dashboard');
    } catch {
      alert('Failed to impersonate business');
    }
  }

  if (isLoading) {
    return <div style={{ padding: '2rem' }}>Loading...</div>;
  }

  if (error || !business) {
    return (
      <div style={{ padding: '2rem' }}>
        <p>{error || 'Business not found'}</p>
        <button onClick={() => navigate('/platform/businesses')}>Back</button>
      </div>
    );
  }

  return (
    <div>
      <div style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <button
            onClick={() => navigate('/platform/businesses')}
            style={{ background: 'none', border: 'none', color: '#4a9fff', cursor: 'pointer', padding: 0, marginBottom: '0.5rem', fontSize: '0.9rem' }}
          >
            &larr; Back to Businesses
          </button>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 600, marginBottom: '0.25rem' }}>{business.name}</h1>
          <p style={{ color: '#6b7280' }}>{business.email}</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button
            onClick={handleImpersonate}
            disabled={!business.active}
            style={{
              padding: '0.5rem 1rem',
              background: business.active ? '#4a9fff' : '#d1d5db',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: business.active ? 'pointer' : 'not-allowed',
              fontWeight: 500,
            }}
          >
            Impersonate
          </button>
          <button
            onClick={handleToggleStatus}
            style={{
              padding: '0.5rem 1rem',
              background: business.active ? '#fee2e2' : '#dcfce7',
              color: business.active ? '#991b1b' : '#166534',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontWeight: 500,
            }}
          >
            {business.active ? 'Deactivate' : 'Activate'}
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
        {/* Business Info */}
        <div style={cardStyle}>
          <h3 style={cardTitleStyle}>Business Information</h3>
          <InfoRow label="Industry" value={business.industry} />
          <InfoRow label="Phone" value={business.phone} />
          <InfoRow label="Address" value={[business.address, business.city, business.state, business.postalCode, business.country].filter(Boolean).join(', ') || null} />
          <InfoRow label="Business Code" value={business.businessCode} />
          <InfoRow label="Timezone" value={business.timezone} />
          <InfoRow label="Created" value={business.createdAt ? new Date(business.createdAt).toLocaleDateString() : null} />
        </div>

        {/* Subscription */}
        <div style={cardStyle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ ...cardTitleStyle, marginBottom: 0 }}>Subscription</h3>
            <button
              onClick={() => setEditingSubscription(!editingSubscription)}
              style={{ background: 'none', border: 'none', color: '#4a9fff', cursor: 'pointer', fontSize: '0.85rem' }}
            >
              {editingSubscription ? 'Cancel' : 'Edit'}
            </button>
          </div>
          {editingSubscription ? (
            <div>
              <div style={{ marginBottom: '0.75rem' }}>
                <label style={labelStyle}>Tier</label>
                <select value={tier} onChange={(e) => setTier(e.target.value)} style={inputStyle}>
                  <option value="starter">Starter</option>
                  <option value="professional">Professional</option>
                  <option value="enterprise">Enterprise</option>
                </select>
              </div>
              <div style={{ marginBottom: '0.75rem' }}>
                <label style={labelStyle}>Status</label>
                <select value={status} onChange={(e) => setStatus(e.target.value)} style={inputStyle}>
                  <option value="trial">Trial</option>
                  <option value="active">Active</option>
                  <option value="suspended">Suspended</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
              <button onClick={handleSaveSubscription} style={saveBtnStyle}>Save Changes</button>
            </div>
          ) : (
            <>
              <InfoRow label="Tier" value={business.subscriptionTier} />
              <InfoRow label="Status" value={business.subscriptionStatus} />
              <InfoRow label="Trial Ends" value={business.trialEndsAt ? new Date(business.trialEndsAt).toLocaleDateString() : 'N/A'} />
              <InfoRow label="Billing Email" value={business.billingEmail} />
            </>
          )}
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
        <StatCard label="Users" value={business.userCount} />
        <StatCard label="Staff Members" value={business.staffCount} />
        <StatCard label="Sites" value={business.siteCount} />
      </div>

      {/* Contact Info */}
      {(business.contactName || business.contactEmail || business.contactPhone) && (
        <div style={{ ...cardStyle, marginBottom: '1.5rem' }}>
          <h3 style={cardTitleStyle}>Contact Person</h3>
          <InfoRow label="Name" value={business.contactName} />
          <InfoRow label="Email" value={business.contactEmail} />
          <InfoRow label="Phone" value={business.contactPhone} />
        </div>
      )}

      {/* Users Table */}
      <div style={cardStyle}>
        <h3 style={cardTitleStyle}>Users ({users.length})</h3>
        {users.length > 0 ? (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #e5e7eb' }}>
                <th style={thStyle}>Name</th>
                <th style={thStyle}>Email</th>
                <th style={thStyle}>Role</th>
                <th style={thStyle}>Permission</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                  <td style={tdStyle}>{u.firstName} {u.lastName}</td>
                  <td style={tdStyle}>{u.email}</td>
                  <td style={tdStyle}><span style={{ textTransform: 'capitalize' }}>{u.userType}</span></td>
                  <td style={tdStyle}>{u.permissionLevel}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p style={{ color: '#9ca3af' }}>No users found</p>
        )}
      </div>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string | number | null | undefined }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.4rem 0', borderBottom: '1px solid #f3f4f6' }}>
      <span style={{ color: '#6b7280', fontSize: '0.9rem' }}>{label}</span>
      <span style={{ fontWeight: 500, fontSize: '0.9rem', textTransform: 'capitalize' }}>{value ?? '—'}</span>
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

const cardStyle: React.CSSProperties = {
  background: 'white',
  borderRadius: '8px',
  padding: '1.5rem',
  border: '1px solid #e5e7eb',
};

const cardTitleStyle: React.CSSProperties = {
  fontSize: '1rem',
  fontWeight: 600,
  marginBottom: '1rem',
};

const thStyle: React.CSSProperties = {
  textAlign: 'left',
  padding: '0.5rem 0.75rem',
  fontWeight: 600,
  fontSize: '0.8rem',
  color: '#6b7280',
};

const tdStyle: React.CSSProperties = {
  padding: '0.5rem 0.75rem',
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '0.85rem',
  fontWeight: 500,
  marginBottom: '0.25rem',
  color: '#374151',
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '0.4rem 0.5rem',
  border: '1px solid #d1d5db',
  borderRadius: '4px',
  fontSize: '0.9rem',
};

const saveBtnStyle: React.CSSProperties = {
  padding: '0.5rem 1rem',
  background: '#4a9fff',
  color: 'white',
  border: 'none',
  borderRadius: '6px',
  cursor: 'pointer',
  fontWeight: 500,
};
