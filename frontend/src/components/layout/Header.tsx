import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../stores';
import { isAdmin } from '../../utils/permissions';
import styles from './Header.module.css';

export function Header() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  function handleLogout() {
    logout();
    navigate('/login');
  }

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    // TODO: Implement search functionality for sites and roles
    console.log('Search:', searchQuery);
  }

  return (
    <header className={styles.header}>
      <div className={styles.searchSection}>
        <form onSubmit={handleSearch} className={styles.searchForm}>
          <div className={styles.searchInputWrapper}>
            <SearchIcon />
            <input
              type="text"
              className={styles.searchInput}
              placeholder="Search sites, roles..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </form>
      </div>
      <div className={styles.spacer} />
      <div className={styles.userSection}>
        {isAdmin(user) && (
          <span className={styles.adminBadge}>Administrator</span>
        )}
        <span className={styles.userName}>
          {user?.firstName} {user?.lastName}
        </span>
        <button onClick={handleLogout} className={styles.logoutButton} title="Sign out">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
        </button>
      </div>
    </header>
  );
}

function SearchIcon() {
  return (
    <svg
      className={styles.searchIcon}
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="11" cy="11" r="8" />
      <path d="M21 21l-4.35-4.35" />
    </svg>
  );
}
