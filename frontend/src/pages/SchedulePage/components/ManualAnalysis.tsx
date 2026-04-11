import { WeeklySummary } from '../../../models/schedule.types';
import styles from './ManualAnalysis.module.css';

interface ManualAnalysisProps {
  summary: WeeklySummary;
}

function formatBreakTime(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;

  if (hours === 0) {
    return `${mins} mins`;
  }

  if (mins === 0) {
    return `${hours} Hrs`;
  }

  return `${hours} Hrs ${mins} mins`;
}

export function ManualAnalysis({ summary }: ManualAnalysisProps) {
  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <div className={styles.line}>{summary.totalHours} Hrs</div>
        <div className={styles.line}>{formatBreakTime(summary.totalBreakMinutes)}</div>
        <div className={styles.label}>Break</div>
      </div>
    </div>
  );
}
