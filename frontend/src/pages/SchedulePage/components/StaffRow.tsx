import { StaffSchedule } from '../../../models/schedule.types';
import { RoleBadge } from './RoleBadge';
import styles from './StaffRow.module.css';

interface StaffRowProps {
  staff: StaffSchedule;
}

export function StaffRow({ staff }: StaffRowProps) {
  return (
    <div className={styles.row}>
      <div className={styles.roles}>
        {staff.roles.map((role) => (
          <RoleBadge key={role.id} role={role} />
        ))}
      </div>
      <div className={styles.name}>{staff.staffName}</div>
    </div>
  );
}
