import styles from './Filters.module.css';

interface FilterDateRangeProps {
  labelFrom?: string;
  labelTo?: string;
  fromValue: string;
  toValue: string;
  onFromChange: (value: string) => void;
  onToChange: (value: string) => void;
}

export function FilterDateRange({
  labelFrom = 'From',
  labelTo = 'To',
  fromValue,
  toValue,
  onFromChange,
  onToChange,
}: FilterDateRangeProps) {
  return (
    <div className={styles.dateRangeGroup}>
      <div className={styles.filterGroup}>
        <label className={styles.filterLabel}>{labelFrom}</label>
        <input
          type="date"
          value={fromValue}
          onChange={(e) => onFromChange(e.target.value)}
          className={styles.filterInput}
        />
      </div>
      <div className={styles.filterGroup}>
        <label className={styles.filterLabel}>{labelTo}</label>
        <input
          type="date"
          value={toValue}
          onChange={(e) => onToChange(e.target.value)}
          className={styles.filterInput}
        />
      </div>
    </div>
  );
}
