import { useScheduleStore } from '../../../stores';
import { format } from 'date-fns';
import styles from './DateRangePicker.module.css';

export function DateRangePicker() {
  const { dateRange, navigateDate } = useScheduleStore();

  function formatDateRange() {
    const start = new Date(dateRange.start);
    const end = new Date(dateRange.end);

    if (dateRange.start === dateRange.end) {
      return format(start, 'MMM d, yyyy');
    }

    const sameMonth = start.getMonth() === end.getMonth();
    const sameYear = start.getFullYear() === end.getFullYear();

    if (sameMonth && sameYear) {
      return `${format(start, 'MMM d')} - ${format(end, 'd, yyyy')}`;
    }

    if (sameYear) {
      return `${format(start, 'MMM d')} - ${format(end, 'MMM d, yyyy')}`;
    }

    return `${format(start, 'MMM d, yyyy')} - ${format(end, 'MMM d, yyyy')}`;
  }

  return (
    <div className={styles.picker}>
      <button
        className={styles.navButton}
        onClick={() => navigateDate('prev')}
        aria-label="Previous"
      >
        &#8249;
      </button>
      <span className={styles.dateRange}>{formatDateRange()}</span>
      <button
        className={styles.navButton}
        onClick={() => navigateDate('next')}
        aria-label="Next"
      >
        &#8250;
      </button>
    </div>
  );
}
