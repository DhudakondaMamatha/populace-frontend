/**
 * Modal style definitions
 * White surface with soft shadow - light overlay
 */

import { colors } from '../colors';
import { typography } from '../typography';
import { spacing } from '../spacing';
import { borders } from '../borders';
import { shadows } from '../shadows';

export const modals = {
  // Background overlay
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    backdropFilter: 'blur(2px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },

  // Modal container
  container: {
    backgroundColor: colors.background.surface,
    borderRadius: borders.radius.lg,
    boxShadow: shadows.modal,
    width: '100%',
    maxHeight: '90vh',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
  },

  // Size variants
  sizes: {
    sm: { maxWidth: '400px' },
    md: { maxWidth: '560px' },
    lg: { maxWidth: '720px' },
    xl: { maxWidth: '960px' },
  },

  // Modal header
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.modal.padding,
    borderBottom: borders.styles.light,
  },

  // Modal title
  title: {
    ...typography.styles.sectionTitle,
    color: colors.text.primary,
    margin: 0,
  },

  // Close button
  closeButton: {
    backgroundColor: 'transparent',
    border: 'none',
    color: colors.text.muted,
    cursor: 'pointer',
    padding: spacing.xxs,
    borderRadius: borders.radius.sm,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'color 0.15s ease',
    hover: {
      color: colors.text.primary,
    },
  },

  // Modal body
  body: {
    padding: spacing.modal.padding,
    overflowY: 'auto',
    flex: 1,
  },

  // Modal footer
  footer: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: spacing.modal.footerGap,
    padding: spacing.modal.padding,
    borderTop: borders.styles.light,
  },

  // Confirmation modal variant
  confirmation: {
    icon: {
      width: '48px',
      height: '48px',
      borderRadius: borders.radius.full,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: spacing.md,
    },
    iconWarning: {
      backgroundColor: '#FEF3C7',
      color: '#D97706',
    },
    iconDanger: {
      backgroundColor: '#FEE2E2',
      color: '#DC2626',
    },
    iconSuccess: {
      backgroundColor: '#D1FAE5',
      color: '#059669',
    },
    message: {
      ...typography.styles.bodyText,
      color: colors.text.secondary,
      textAlign: 'center',
    },
  },
};
