/**
 * Card style definitions
 * White background with soft shadow for floating effect
 */

import { colors } from '../colors';
import { typography } from '../typography';
import { spacing } from '../spacing';
import { borders } from '../borders';
import { shadows } from '../shadows';

export const cards = {
  // Base card
  base: {
    backgroundColor: colors.background.surface,
    border: borders.styles.light,
    borderRadius: borders.radius.md,
    boxShadow: shadows.card,
    padding: spacing.card.padding,
  },

  // Card with hover effect
  interactive: {
    backgroundColor: colors.background.surface,
    border: borders.styles.light,
    borderRadius: borders.radius.md,
    boxShadow: shadows.card,
    padding: spacing.card.padding,
    cursor: 'pointer',
    transition: 'box-shadow 0.15s ease, transform 0.15s ease',
    hover: {
      boxShadow: shadows.cardHover,
      transform: 'translateY(-1px)',
    },
  },

  // Card header
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
    paddingBottom: spacing.sm,
    borderBottom: borders.styles.light,
  },

  // Card title
  title: {
    ...typography.styles.cardTitle,
    color: colors.text.primary,
    margin: 0,
  },

  // Card body
  body: {
    color: colors.text.primary,
  },

  // Card footer
  footer: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: spacing.sm,
    marginTop: spacing.md,
    paddingTop: spacing.sm,
    borderTop: borders.styles.light,
  },

  // Compact card variant
  compact: {
    padding: spacing.sm,
  },

  // Flat card (no shadow)
  flat: {
    backgroundColor: colors.background.surface,
    border: borders.styles.light,
    borderRadius: borders.radius.md,
    boxShadow: 'none',
    padding: spacing.card.padding,
  },

  // Stat card for dashboard
  stat: {
    backgroundColor: colors.background.surface,
    border: borders.styles.light,
    borderRadius: borders.radius.md,
    boxShadow: shadows.card,
    padding: spacing.md,
    statValue: {
      ...typography.styles.pageTitle,
      color: colors.text.primary,
      marginBottom: spacing.xxs,
    },
    statLabel: {
      ...typography.styles.smallText,
      color: colors.text.secondary,
    },
  },
};
