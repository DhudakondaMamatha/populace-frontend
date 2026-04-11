/**
 * Spacing configuration
 * Consistent padding, margins, and gaps
 */

export const spacing = {
  // Base spacing values
  none: '0',
  xxs: '0.25rem',   // 4px
  xs: '0.5rem',     // 8px
  sm: '0.75rem',    // 12px
  md: '1rem',       // 16px
  lg: '1.5rem',     // 24px
  xl: '2rem',       // 32px
  xxl: '3rem',      // 48px

  // Component-specific spacing
  page: {
    paddingX: '1.5rem',
    paddingY: '1.5rem',
  },

  card: {
    padding: '1.25rem',
    gap: '1rem',
  },

  form: {
    fieldGap: '1rem',
    labelGap: '0.5rem',
    inputPaddingX: '0.75rem',
    inputPaddingY: '0.625rem',
  },

  table: {
    cellPaddingX: '1rem',
    cellPaddingY: '0.75rem',
    headerPaddingY: '0.875rem',
  },

  button: {
    paddingX: '1rem',
    paddingY: '0.5rem',
    gap: '0.5rem',
  },

  modal: {
    padding: '1.5rem',
    headerGap: '1rem',
    footerGap: '0.75rem',
  },
};
