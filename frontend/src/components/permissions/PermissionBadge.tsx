import { PermissionLevel } from '../../models/auth.types';
import { formatPermissionLevel } from '../../utils/permissions';

interface PermissionBadgeProps {
  level: PermissionLevel;
  size?: 'sm' | 'md';
}

const PERMISSION_COLORS: Record<PermissionLevel, { background: string; text: string }> = {
  ADMIN: { background: '#FEF3F2', text: '#991B1B' },
  MANAGER: { background: '#E8F3FF', text: '#1E40AF' },
  EXECUTOR: { background: '#ECFDF3', text: '#166534' },
  VIEWER: { background: '#F4F4F5', text: '#52525B' },
};

const SIZES = {
  sm: {
    fontSize: '0.625rem',
    padding: '0.125rem 0.5rem',
  },
  md: {
    fontSize: '0.75rem',
    padding: '0.25rem 0.625rem',
  },
};

export function PermissionBadge({ level, size = 'md' }: PermissionBadgeProps) {
  const colors = PERMISSION_COLORS[level];
  const sizeStyles = SIZES[size];

  const style: React.CSSProperties = {
    backgroundColor: colors.background,
    color: colors.text,
    fontSize: sizeStyles.fontSize,
    padding: sizeStyles.padding,
    borderRadius: '9999px',
    fontWeight: 500,
    display: 'inline-block',
    textTransform: 'capitalize',
  };

  return <span style={style}>{formatPermissionLevel(level)}</span>;
}
