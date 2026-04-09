import styles from './Filters.module.css';

interface FilterInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  debounceMs?: number;
}

export function FilterInput({
  label,
  value,
  onChange,
  placeholder = 'Search...',
}: FilterInputProps) {
  return (
    <div className={styles.filterGroup}>
      <label className={styles.filterLabel}>{label}</label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={styles.filterInput}
      />
    </div>
  );
}
