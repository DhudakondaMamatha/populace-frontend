import styles from './EmptyState.module.css';

interface EmptyStateProps {
  message: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export function EmptyState({ message, action }: EmptyStateProps) {
  return (
    <div className={styles.container}>
      <div className={styles.icon}>0</div>
      <p className={styles.message}>{message}</p>
      {action && (
        <button onClick={action.onClick} className={styles.actionButton}>
          {action.label}
        </button>
      )}
    </div>
  );
}
