import { NavLink } from 'react-router-dom';
import { useNavigationStore } from '../../stores';
import styles from './Sidebar.module.css';

export function Sidebar() {
  const { items } = useNavigationStore();

  return (
    <aside className={styles.sidebar}>
      <div className={styles.logo}>Populace</div>
      <nav className={styles.nav}>
        {items.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              isActive ? `${styles.link} ${styles.active}` : styles.link
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
