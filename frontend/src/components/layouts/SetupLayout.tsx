import { Outlet } from 'react-router-dom';
import { useOnboardingStore, useAuthStore } from '../../stores';
import { SetupProgress } from '../setup/SetupProgress';
import styles from './SetupLayout.module.css';

export function SetupLayout() {
  const { user, logout } = useAuthStore();
  const { status } = useOnboardingStore();

  const handleLogout = () => {
    logout();
    window.location.href = '/login';
  };

  return (
    <div className={styles.layout}>
      <header className={styles.header}>
        <div className={styles.logo}>Populace</div>
        <div className={styles.headerRight}>
          <span className={styles.userName}>{user?.firstName}</span>
          <button className={styles.logoutButton} onClick={handleLogout} title="Sign out">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
          </button>
        </div>
      </header>

      <div className={styles.progressContainer}>
        {status && <SetupProgress stages={status.stages} />}
      </div>

      <main className={styles.content}>
        <Outlet />
      </main>
    </div>
  );
}
