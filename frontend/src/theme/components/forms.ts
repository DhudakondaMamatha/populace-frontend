/**
 * Form style definitions
 * White inputs with light borders - subtle focus states
 */

import { colors } from '../colors';
import { typography } from '../typography';
import { spacing } from '../spacing';
import { borders } from '../borders';

const baseInput = {
  fontFamily: typography.fontFamily.primary,
  fontSize: typography.fontSize.sm,
  color: colors.text.primary,
  backgroundColor: colors.background.surface,
  border: borders.styles.light,
  borderRadius: borders.radius.md,
  paddingTop: spacing.form.inputPaddingY,
  paddingBottom: spacing.form.inputPaddingY,
  paddingLeft: spacing.form.inputPaddingX,
  paddingRight: spacing.form.inputPaddingX,
  width: '100%',
  outline: 'none',
  transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
};

export const forms = {
  // Form group container
  fieldGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing.form.labelGap,
    marginBottom: spacing.form.fieldGap,
  },

  // Form label
  label: {
    fontFamily: typography.fontFamily.primary,
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.primary,
  },

  // Required indicator
  required: {
    color: '#DC2626',
    marginLeft: '2px',
  },

  // Text input
  input: {
    ...baseInput,
    focus: {
      borderColor: colors.border.focus,
      boxShadow: '0 0 0 3px rgba(147, 197, 253, 0.25)',
    },
    error: {
      borderColor: '#FCA5A5',
      boxShadow: '0 0 0 3px rgba(252, 165, 165, 0.25)',
    },
    disabled: {
      backgroundColor: colors.interactive.disabledBackground,
      color: colors.interactive.disabledText,
      cursor: 'not-allowed',
    },
  },

  // Textarea
  textarea: {
    ...baseInput,
    minHeight: '100px',
    resize: 'vertical',
  },

  // Select dropdown
  select: {
    ...baseInput,
    appearance: 'none' as const,
    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%236B7280' d='M3 4l3 3 3-3'/%3E%3C/svg%3E")`,
    backgroundRepeat: 'no-repeat' as const,
    backgroundPosition: 'right 12px center',
    paddingRight: '2.5rem',
  },

  // Checkbox
  checkbox: {
    width: '16px',
    height: '16px',
    accentColor: colors.primary.main,
    cursor: 'pointer',
  },

  // Checkbox label
  checkboxLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: spacing.xs,
    fontSize: typography.fontSize.sm,
    color: colors.text.primary,
    cursor: 'pointer',
  },

  // Helper text
  helperText: {
    fontSize: typography.fontSize.xs,
    color: colors.text.muted,
    marginTop: spacing.xxs,
  },

  // Error message
  errorText: {
    fontSize: typography.fontSize.xs,
    color: '#DC2626',
    marginTop: spacing.xxs,
  },

  // Form actions row
  actions: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: spacing.sm,
    marginTop: spacing.lg,
    paddingTop: spacing.md,
    borderTop: borders.styles.light,
  },
};
