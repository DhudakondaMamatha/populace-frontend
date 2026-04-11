/**
 * Typography configuration
 * Consistent font sizes, weights, and line heights
 */

export const typography = {
  fontFamily: {
    primary: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    heading: "'Poppins', 'Inter', sans-serif",
  },

  fontSize: {
    xs: '0.75rem',     // 12px
    sm: '0.875rem',    // 14px
    base: '1rem',      // 16px
    lg: '1.125rem',    // 18px
    xl: '1.25rem',     // 20px
    xxl: '1.5rem',     // 24px
    xxxl: '2rem',      // 32px
  },

  fontWeight: {
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  },

  lineHeight: {
    tight: 1.25,
    normal: 1.5,
    relaxed: 1.75,
  },

  // Ready-made text styles
  styles: {
    pageTitle: {
      fontFamily: "'Poppins', sans-serif",
      fontSize: '1.5rem',
      fontWeight: 600,
      lineHeight: 1.25,
    },
    sectionTitle: {
      fontFamily: "'Poppins', sans-serif",
      fontSize: '1.125rem',
      fontWeight: 600,
      lineHeight: 1.25,
    },
    cardTitle: {
      fontFamily: "'Inter', sans-serif",
      fontSize: '1rem',
      fontWeight: 600,
      lineHeight: 1.5,
    },
    bodyText: {
      fontFamily: "'Inter', sans-serif",
      fontSize: '0.875rem',
      fontWeight: 400,
      lineHeight: 1.5,
    },
    smallText: {
      fontFamily: "'Inter', sans-serif",
      fontSize: '0.75rem',
      fontWeight: 400,
      lineHeight: 1.5,
    },
    label: {
      fontFamily: "'Inter', sans-serif",
      fontSize: '0.875rem',
      fontWeight: 500,
      lineHeight: 1.5,
    },
  },
};
