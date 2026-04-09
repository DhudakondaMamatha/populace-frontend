/**
 * Status chip style definitions
 * Pastel backgrounds with matching text colors
 */

import { colors, StatusType } from '../colors';
import { typography } from '../typography';
import { borders } from '../borders';

// Base chip style
const baseChip = {
  fontFamily: typography.fontFamily.primary,
  fontSize: typography.fontSize.xs,
  fontWeight: typography.fontWeight.medium,
  paddingTop: '0.25rem',
  paddingBottom: '0.25rem',
  paddingLeft: '0.625rem',
  paddingRight: '0.625rem',
  borderRadius: borders.radius.full,
  display: 'inline-flex',
  alignItems: 'center',
  gap: '0.25rem',
  textTransform: 'capitalize',
};

export const statusChips = {
  // Get style for a specific status
  getStatusStyle: (status: StatusType) => {
    const statusColors = colors.status[status];
    return {
      ...baseChip,
      backgroundColor: statusColors.background,
      color: statusColors.text,
    };
  },

  // Pre-defined status styles
  allocated: {
    ...baseChip,
    backgroundColor: colors.status.allocated.background,
    color: colors.status.allocated.text,
  },

  confirmed: {
    ...baseChip,
    backgroundColor: colors.status.confirmed.background,
    color: colors.status.confirmed.text,
  },

  declined: {
    ...baseChip,
    backgroundColor: colors.status.declined.background,
    color: colors.status.declined.text,
  },

  cancelled: {
    ...baseChip,
    backgroundColor: colors.status.cancelled.background,
    color: colors.status.cancelled.text,
  },

  pending: {
    ...baseChip,
    backgroundColor: colors.status.pending.background,
    color: colors.status.pending.text,
  },

  // Size variants
  sizes: {
    sm: {
      fontSize: '0.625rem',
      paddingTop: '0.125rem',
      paddingBottom: '0.125rem',
      paddingLeft: '0.5rem',
      paddingRight: '0.5rem',
    },
    md: {
      fontSize: typography.fontSize.xs,
      paddingTop: '0.25rem',
      paddingBottom: '0.25rem',
      paddingLeft: '0.625rem',
      paddingRight: '0.625rem',
    },
    lg: {
      fontSize: typography.fontSize.sm,
      paddingTop: '0.375rem',
      paddingBottom: '0.375rem',
      paddingLeft: '0.875rem',
      paddingRight: '0.875rem',
    },
  },

  // With dot indicator
  withDot: {
    dot: {
      width: '6px',
      height: '6px',
      borderRadius: borders.radius.full,
      backgroundColor: 'currentColor',
    },
  },
};
