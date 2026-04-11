import styles from './PageLoading.module.css';

export function PageLoading() {
  return (
    <div className={styles.container}>
      <div className={styles.spinner} />
      <span className={styles.text}>Loading...</span>
    </div>
  );
}
