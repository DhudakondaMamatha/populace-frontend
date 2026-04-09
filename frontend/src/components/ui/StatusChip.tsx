import { statusChips, StatusType } from '../../theme';

type ChipSize = 'sm' | 'md' | 'lg';

interface StatusChipProps {
  status: StatusType;
  size?: ChipSize;
  showDot?: boolean;
  label?: string;
}

export function StatusChip({
  status,
  size = 'md',
  showDot = false,
  label,
}: StatusChipProps) {
  const chipStyle = statusChips.getStatusStyle(status);
  const sizeStyle = statusChips.sizes[size];

  const displayLabel = label || status;

  return (
    <span style={{ ...chipStyle, ...sizeStyle }}>
      {showDot && <span style={statusChips.withDot.dot} />}
      {displayLabel}
    </span>
  );
}
