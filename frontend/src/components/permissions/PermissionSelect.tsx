import { PermissionLevel } from '../../models/auth.types';
import { formatPermissionLevel, getPermissionDescription } from '../../utils/permissions';

interface PermissionSelectProps {
  value: PermissionLevel;
  onChange: (value: PermissionLevel) => void;
  disabled?: boolean;
  excludeAdmin?: boolean;
}

const ALL_LEVELS: PermissionLevel[] = ['ADMIN', 'MANAGER', 'EXECUTOR', 'VIEWER'];

export function PermissionSelect({
  value,
  onChange,
  disabled = false,
  excludeAdmin = false,
}: PermissionSelectProps) {
  const levels = excludeAdmin
    ? ALL_LEVELS.filter((l) => l !== 'ADMIN')
    : ALL_LEVELS;

  const handleChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    onChange(event.target.value as PermissionLevel);
  };

  const selectStyle: React.CSSProperties = {
    width: '100%',
    padding: '0.5rem 0.75rem',
    fontSize: '0.875rem',
    border: '1px solid #E5EBE8',
    borderRadius: '0.375rem',
    backgroundColor: disabled ? '#F9FAFB' : '#FFFFFF',
    color: disabled ? '#9CA3AF' : '#1F2937',
    cursor: disabled ? 'not-allowed' : 'pointer',
  };

  const descriptionStyle: React.CSSProperties = {
    fontSize: '0.75rem',
    color: '#6B7280',
    marginTop: '0.25rem',
  };

  return (
    <div>
      <select
        value={value}
        onChange={handleChange}
        disabled={disabled}
        style={selectStyle}
      >
        {levels.map((level) => (
          <option key={level} value={level}>
            {formatPermissionLevel(level)}
          </option>
        ))}
      </select>
      <p style={descriptionStyle}>{getPermissionDescription(value)}</p>
    </div>
  );
}
