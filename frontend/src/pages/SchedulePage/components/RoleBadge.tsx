import { ScheduleRole } from '../../../models/schedule.types';
import { getRoleColor, getRoleTextColor } from '../utils/schedule.utils';
import styles from './RoleBadge.module.css';

interface RoleBadgeProps {
  role: ScheduleRole;
}

export function RoleBadge({ role }: RoleBadgeProps) {
  const backgroundColor = role.color || getRoleColor(role.name);
  const textColor = getRoleTextColor(role.name);

  return (
    <span
      className={styles.badge}
      style={{ backgroundColor, color: textColor }}
    >
      {role.name}
    </span>
  );
}
