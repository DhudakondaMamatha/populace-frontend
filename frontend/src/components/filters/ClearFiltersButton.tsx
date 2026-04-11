import styles from './Filters.module.css';

interface ClearFiltersButtonProps {
  onClick: () => void;
  disabled?: boolean;
}

export function ClearFiltersButton({ onClick, disabled = false }: ClearFiltersButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={styles.clearButton}
    >
      Clear Filters
    </button>
  );
}
