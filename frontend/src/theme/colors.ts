/**
 * Global color palette - Light theme only
 * All colors are soft and pastel for a fresh, balanced feel
 */

export const colors = {
  // App backgrounds
  background: {
    app: '#F7FBF9',
    surface: '#FFFFFF',
    hover: '#F2FAF6',
    overlay: 'rgba(255, 255, 255, 0.85)',
  },

  // Borders and dividers
  border: {
    light: '#EDF3F0',
    medium: '#E5EBE8',
    focus: '#93C5FD',
  },

  // Text colors
  text: {
    primary: '#1F2937',
    secondary: '#6B7280',
    muted: '#9CA3AF',
    inverse: '#FFFFFF',
  },

  // Primary accent
  primary: {
    main: '#2563EB',
    light: '#DBEAFE',
    text: '#1E40AF',
  },

  // Status colors (pastel backgrounds with matching text)
  status: {
    allocated: {
      background: '#E8F3FF',
      text: '#1E40AF',
    },
    confirmed: {
      background: '#ECFDF3',
      text: '#166534',
    },
    declined: {
      background: '#FEF3F2',
      text: '#991B1B',
    },
    cancelled: {
      background: '#F4F4F5',
      text: '#52525B',
    },
    pending: {
      background: '#FEF9C3',
      text: '#854D0E',
    },
  },

  // Interactive states
  interactive: {
    hoverLight: '#F2FAF6',
    activeLight: '#E8F5F0',
    disabledBackground: '#F9FAFB',
    disabledText: '#D1D5DB',
  },
};

export type StatusType = keyof typeof colors.status;
