import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../stores';

export function ImpersonationBanner() {
  const { isImpersonating, impersonatedBusinessName, exitImpersonation } = useAuthStore();
  const navigate = useNavigate();

  if (!isImpersonating) return null;

  function handleExit() {
    exitImpersonation();
    navigate('/platform/dashboard');
  }

  return (
    <div style={{
      background: '#fbbf24',
      color: '#78350f',
      padding: '8px 16px',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      gap: '12px',
      fontSize: '0.9rem',
      fontWeight: 500,
      zIndex: 9999,
    }}>
      <span>
        Acting as <strong>{impersonatedBusinessName}</strong>
      </span>
      <button
        onClick={handleExit}
        style={{
          background: '#78350f',
          color: '#fbbf24',
          border: 'none',
          borderRadius: '4px',
          padding: '4px 12px',
          cursor: 'pointer',
          fontWeight: 600,
          fontSize: '0.8rem',
        }}
      >
        Exit
      </button>
    </div>
  );
}
