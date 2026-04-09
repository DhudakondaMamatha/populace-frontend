import { NavLink } from 'react-router-dom';
import { useAuthStore } from '../../stores';

const PLATFORM_NAV = [
  {
    label: '',
    items: [
      { path: '/platform/dashboard', label: 'Dashboard' },
    ],
  },
  {
    label: 'Management',
    items: [
      { path: '/platform/businesses', label: 'Businesses' },
    ],
  },
];

export function PlatformSidebar() {
  const { logout } = useAuthStore();

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">P</div>
        <span className="sidebar-logo-text">Populace</span>
      </div>
      <div style={{ padding: '8px 16px', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'rgba(255,255,255,0.4)' }}>
        Platform Admin
      </div>
      <nav className="sidebar-nav">
        {PLATFORM_NAV.map((group, idx) => (
          <div key={idx} className="sidebar-section">
            {group.label && (
              <div className="sidebar-section-label">{group.label}</div>
            )}
            {group.items.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  isActive ? 'sidebar-link active' : 'sidebar-link'
                }
              >
                <span>{item.label}</span>
              </NavLink>
            ))}
          </div>
        ))}
      </nav>
      <div className="sidebar-footer">
        <button
          onClick={logout}
          style={{
            background: 'none',
            border: 'none',
            color: 'rgba(255,255,255,0.6)',
            cursor: 'pointer',
            fontSize: '0.85rem',
            padding: '8px 0',
          }}
        >
          Sign Out
        </button>
      </div>
    </aside>
  );
}
