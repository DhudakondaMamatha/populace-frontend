/**
 * Table style definitions
 * White surface with light separators - no dark headers
 */

import { colors } from '../colors';
import { typography } from '../typography';
import { spacing } from '../spacing';
import { borders } from '../borders';
import { shadows } from '../shadows';

export const tables = {
  // Table container
  container: {
    backgroundColor: colors.background.surface,
    borderRadius: borders.radius.md,
    border: borders.styles.light,
    boxShadow: shadows.card,
    overflow: 'hidden',
  },

  // Table element
  table: {
    width: '100%',
    borderCollapse: 'collapse',
  },

  // Table header row
  headerRow: {
    backgroundColor: colors.background.surface,
    borderBottom: borders.styles.light,
  },

  // Table header cell
  headerCell: {
    fontFamily: typography.fontFamily.primary,
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.secondary,
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    textAlign: 'left',
    paddingTop: spacing.table.headerPaddingY,
    paddingBottom: spacing.table.headerPaddingY,
    paddingLeft: spacing.table.cellPaddingX,
    paddingRight: spacing.table.cellPaddingX,
  },

  // Table body row
  bodyRow: {
    borderBottom: borders.styles.light,
    transition: 'background-color 0.15s ease',
  },

  // Row hover state
  bodyRowHover: {
    backgroundColor: colors.interactive.hoverLight,
  },

  // Table body cell
  bodyCell: {
    fontFamily: typography.fontFamily.primary,
    fontSize: typography.fontSize.sm,
    color: colors.text.primary,
    paddingTop: spacing.table.cellPaddingY,
    paddingBottom: spacing.table.cellPaddingY,
    paddingLeft: spacing.table.cellPaddingX,
    paddingRight: spacing.table.cellPaddingX,
    verticalAlign: 'middle',
  },

  // Empty state
  emptyState: {
    textAlign: 'center',
    paddingTop: spacing.xxl,
    paddingBottom: spacing.xxl,
    color: colors.text.muted,
    fontSize: typography.fontSize.sm,
  },

  // Compact variant
  compact: {
    headerCell: {
      paddingTop: '0.5rem',
      paddingBottom: '0.5rem',
      paddingLeft: '0.75rem',
      paddingRight: '0.75rem',
    },
    bodyCell: {
      paddingTop: '0.5rem',
      paddingBottom: '0.5rem',
      paddingLeft: '0.75rem',
      paddingRight: '0.75rem',
    },
  },
};
