import { useScheduleStore } from '../../../stores';
import { ViewToggle } from './ViewToggle';
import { DateRangePicker } from './DateRangePicker';
import styles from './ScheduleHeader.module.css';

export function ScheduleHeader() {
  const { selectedDate, viewMode: _viewMode } = useScheduleStore();

  const dayName = new Date(selectedDate).toLocaleDateString('en-US', {
    weekday: 'long',
  });

  return (
    <div className={styles.header}>
      <h1 className={styles.title}>Schedule</h1>
      <div className={styles.controls}>
        <DateRangePicker />
        <span className={styles.dayName}>{dayName}</span>
        <ViewToggle />
      </div>
    </div>
  );
}
