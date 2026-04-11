import { ReactNode } from 'react';
import styles from './Filters.module.css';

interface FilterBarProps {
  children: ReactNode;
}

export function FilterBar({ children }: FilterBarProps) {
  return (
    <div className={styles.filterBar}>
      {children}
    </div>
  );
}
