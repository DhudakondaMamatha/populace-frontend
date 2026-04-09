/**
 * Global theme configuration
 * Single source of truth for all UI styling
 * Light-only theme with fresh, balanced colors
 */

import { colors, StatusType } from './colors';
import { typography } from './typography';
import { spacing } from './spacing';
import { borders } from './borders';
import { shadows } from './shadows';
import { buttons, tabs, tables, forms, cards, modals, statusChips } from './components';

export const theme = {
  colors,
  typography,
  spacing,
  borders,
  shadows,
  components: {
    buttons,
    tabs,
    tables,
    forms,
    cards,
    modals,
    statusChips,
  },
};

// Re-export for convenience
export {
  colors,
  typography,
  spacing,
  borders,
  shadows,
  buttons,
  tabs,
  tables,
  forms,
  cards,
  modals,
  statusChips,
};

export type { StatusType };

// CSS custom properties generator for global styles
export function generateCssVariables(): string {
  return `
    :root {
      /* Background colors */
      --color-bg-app: ${colors.background.app};
      --color-bg-surface: ${colors.background.surface};
      --color-bg-hover: ${colors.background.hover};
      --color-bg-overlay: ${colors.background.overlay};

      /* Border colors */
      --color-border-light: ${colors.border.light};
      --color-border-medium: ${colors.border.medium};
      --color-border-focus: ${colors.border.focus};

      /* Text colors */
      --color-text-primary: ${colors.text.primary};
      --color-text-secondary: ${colors.text.secondary};
      --color-text-muted: ${colors.text.muted};
      --color-text-inverse: ${colors.text.inverse};

      /* Primary accent */
      --color-primary: ${colors.primary.main};
      --color-primary-light: ${colors.primary.light};
      --color-primary-text: ${colors.primary.text};

      /* Status colors */
      --color-status-allocated-bg: ${colors.status.allocated.background};
      --color-status-allocated-text: ${colors.status.allocated.text};
      --color-status-confirmed-bg: ${colors.status.confirmed.background};
      --color-status-confirmed-text: ${colors.status.confirmed.text};
      --color-status-declined-bg: ${colors.status.declined.background};
      --color-status-declined-text: ${colors.status.declined.text};
      --color-status-cancelled-bg: ${colors.status.cancelled.background};
      --color-status-cancelled-text: ${colors.status.cancelled.text};
      --color-status-pending-bg: ${colors.status.pending.background};
      --color-status-pending-text: ${colors.status.pending.text};

      /* Typography */
      --font-family-primary: ${typography.fontFamily.primary};
      --font-family-heading: ${typography.fontFamily.heading};

      /* Font sizes */
      --font-size-xs: ${typography.fontSize.xs};
      --font-size-sm: ${typography.fontSize.sm};
      --font-size-base: ${typography.fontSize.base};
      --font-size-lg: ${typography.fontSize.lg};
      --font-size-xl: ${typography.fontSize.xl};
      --font-size-xxl: ${typography.fontSize.xxl};

      /* Spacing */
      --spacing-xxs: ${spacing.xxs};
      --spacing-xs: ${spacing.xs};
      --spacing-sm: ${spacing.sm};
      --spacing-md: ${spacing.md};
      --spacing-lg: ${spacing.lg};
      --spacing-xl: ${spacing.xl};
      --spacing-xxl: ${spacing.xxl};

      /* Border radius */
      --radius-sm: ${borders.radius.sm};
      --radius-md: ${borders.radius.md};
      --radius-lg: ${borders.radius.lg};
      --radius-full: ${borders.radius.full};

      /* Shadows */
      --shadow-xs: ${shadows.xs};
      --shadow-sm: ${shadows.sm};
      --shadow-md: ${shadows.md};
      --shadow-card: ${shadows.card};
      --shadow-dropdown: ${shadows.dropdown};
      --shadow-modal: ${shadows.modal};
    }
  `;
}

export default theme;
