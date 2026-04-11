/**
 * Button style definitions
 * All buttons use light fills - no dark backgrounds
 */

import { colors } from '../colors';
import { typography } from '../typography';
import { spacing } from '../spacing';
import { borders } from '../borders';
import { shadows } from '../shadows';

const baseButton = {
  fontFamily: typography.fontFamily.primary,
  fontSize: typography.fontSize.sm,
  fontWeight: typography.fontWeight.medium,
  lineHeight: typography.lineHeight.normal,
  paddingTop: spacing.button.paddingY,
  paddingBottom: spacing.button.paddingY,
  paddingLeft: spacing.button.paddingX,
  paddingRight: spacing.button.paddingX,
  borderRadius: borders.radius.md,
  cursor: 'pointer',
  transition: 'all 0.15s ease',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: spacing.button.gap,
};

export const buttons = {
  // Primary button - soft blue
  primary: {
    ...baseButton,
    backgroundColor: colors.primary.main,
    color: colors.text.inverse,
    border: 'none',
    boxShadow: shadows.button,
    hover: {
      backgroundColor: '#1D4ED8',
      boxShadow: shadows.buttonHover,
    },
    disabled: {
      backgroundColor: colors.interactive.disabledBackground,
      color: colors.interactive.disabledText,
      cursor: 'not-allowed',
    },
  },

  // Secondary button - outline style
  secondary: {
    ...baseButton,
    backgroundColor: colors.background.surface,
    color: colors.text.primary,
    border: borders.styles.light,
    boxShadow: shadows.xs,
    hover: {
      backgroundColor: colors.background.hover,
      borderColor: colors.border.medium,
    },
    disabled: {
      backgroundColor: colors.interactive.disabledBackground,
      color: colors.interactive.disabledText,
      cursor: 'not-allowed',
    },
  },

  // Ghost button - minimal style
  ghost: {
    ...baseButton,
    backgroundColor: 'transparent',
    color: colors.text.secondary,
    border: 'none',
    boxShadow: 'none',
    hover: {
      backgroundColor: colors.background.hover,
      color: colors.text.primary,
    },
    disabled: {
      color: colors.interactive.disabledText,
      cursor: 'not-allowed',
    },
  },

  // Link button - text only
  link: {
    ...baseButton,
    backgroundColor: 'transparent',
    color: colors.primary.main,
    border: 'none',
    boxShadow: 'none',
    padding: 0,
    hover: {
      textDecoration: 'underline',
    },
    disabled: {
      color: colors.interactive.disabledText,
      cursor: 'not-allowed',
    },
  },

  // Size variants
  sizes: {
    sm: {
      fontSize: typography.fontSize.xs,
      paddingTop: '0.375rem',
      paddingBottom: '0.375rem',
      paddingLeft: '0.75rem',
      paddingRight: '0.75rem',
    },
    md: {
      fontSize: typography.fontSize.sm,
      paddingTop: spacing.button.paddingY,
      paddingBottom: spacing.button.paddingY,
      paddingLeft: spacing.button.paddingX,
      paddingRight: spacing.button.paddingX,
    },
    lg: {
      fontSize: typography.fontSize.base,
      paddingTop: '0.75rem',
      paddingBottom: '0.75rem',
      paddingLeft: '1.5rem',
      paddingRight: '1.5rem',
    },
  },
};
