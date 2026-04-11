import styles from './OrgSelector.module.css';

export function OrgSelector() {
  return (
    <div className={styles.selector}>
      <span className={styles.label}>Org Name / Role</span>
    </div>
  );
}
