import { useScheduleStore } from '../../../stores';
import { ViewMode } from '../../../models/schedule.types';
import styles from './ViewToggle.module.css';

const VIEW_OPTIONS: { value: ViewMode; label: string }[] = [
  { value: 'month', label: 'Month' },
  { value: 'week', label: 'Week' },
  { value: 'day', label: 'Day' },
];

export function ViewToggle() {
  const { viewMode, setViewMode } = useScheduleStore();

  function getButtonClass(optionValue: ViewMode): string {
    const isActive = viewMode === optionValue;
    return isActive ? `${styles.button} ${styles.active}` : styles.button;
  }

  return (
    <div className={styles.toggle}>
      {VIEW_OPTIONS.map((option) => (
        <button
          key={option.value}
          className={getButtonClass(option.value)}
          onClick={() => setViewMode(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
