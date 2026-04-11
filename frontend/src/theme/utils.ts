/**
 * Theme utility functions
 * Helpers for working with theme values
 */

import { colors, StatusType } from './colors';

/**
 * Get status color pair for a given status
 */
export function getStatusColors(status: StatusType) {
  return colors.status[status] || colors.status.cancelled;
}

/**
 * Get inline style object for a status chip
 */
export function getStatusChipStyle(status: StatusType): React.CSSProperties {
  const statusColors = getStatusColors(status);
  return {
    backgroundColor: statusColors.background,
    color: statusColors.text,
  };
}

/**
 * Convert status string to StatusType safely
 */
export function toStatusType(status: string): StatusType {
  const validStatuses: StatusType[] = [
    'allocated',
    'confirmed',
    'declined',
    'cancelled',
    'pending',
  ];

  const normalized = status.toLowerCase() as StatusType;
  return validStatuses.includes(normalized) ? normalized : 'cancelled';
}

/**
 * Merge style objects safely
 */
export function mergeStyles(
  ...styles: (React.CSSProperties | undefined)[]
): React.CSSProperties {
  return styles.reduce<React.CSSProperties>((merged, style) => {
    if (style) {
      return { ...merged, ...style };
    }
    return merged;
  }, {});
}

/**
 * Create a style object from CSS custom properties
 */
export function cssVar(name: string): string {
  return `var(--${name})`;
}
