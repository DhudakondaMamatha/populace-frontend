/**
 * Tab style definitions
 * Light mint background with white active state - no dark tabs
 */

import { colors } from '../colors';
import { typography } from '../typography';
import { spacing } from '../spacing';
import { borders } from '../borders';

export const tabs = {
  // Tab bar container
  container: {
    backgroundColor: colors.background.hover,
    borderRadius: borders.radius.md,
    padding: '4px',
    display: 'flex',
    gap: '4px',
  },

  // Individual tab
  tab: {
    fontFamily: typography.fontFamily.primary,
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.secondary,
    backgroundColor: 'transparent',
    border: 'none',
    borderRadius: borders.radius.sm,
    paddingTop: '0.5rem',
    paddingBottom: '0.5rem',
    paddingLeft: '1rem',
    paddingRight: '1rem',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  },

  // Active tab state
  tabActive: {
    backgroundColor: colors.background.surface,
    color: colors.text.primary,
    fontWeight: typography.fontWeight.semibold,
  },

  // Hover state for inactive tabs
  tabHover: {
    backgroundColor: colors.background.surface,
    color: colors.text.primary,
  },

  // Underline variant
  underline: {
    container: {
      backgroundColor: 'transparent',
      borderBottom: borders.styles.light,
      padding: 0,
      gap: spacing.lg,
    },
    tab: {
      backgroundColor: 'transparent',
      borderRadius: 0,
      paddingTop: '0.75rem',
      paddingBottom: '0.75rem',
      paddingLeft: 0,
      paddingRight: 0,
      borderBottom: '2px solid transparent',
      marginBottom: '-1px',
    },
    tabActive: {
      color: colors.primary.main,
      borderBottomColor: colors.primary.main,
    },
  },
};
