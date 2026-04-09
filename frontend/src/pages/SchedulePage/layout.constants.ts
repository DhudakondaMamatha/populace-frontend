/**
 * Shared layout constants for Schedule views
 * All views must reference these values - no magic numbers allowed
 */

export const SCHEDULE_LAYOUT = {
  /** Width of the staff info column (left side) */
  STAFF_COLUMN_WIDTH: 240,

  /** Minimum width for each day column in week/month views */
  DAY_COLUMN_MIN_WIDTH: 140,

  /** Height of header row */
  HEADER_HEIGHT: 48,

  /** Minimum height for each staff row */
  ROW_MIN_HEIGHT: 80,

  /** Width of each hour in day view timeline */
  HOUR_WIDTH: 60,

  /** Width of the analysis column in week view */
  ANALYSIS_COLUMN_WIDTH: 110,

  /** Start hour for day view timeline (0 = midnight) */
  TIMELINE_START_HOUR: 0,

  /** End hour for day view timeline (24 = midnight next day) */
  TIMELINE_END_HOUR: 24,
} as const;

/** CSS variable names for layout values */
export const LAYOUT_CSS_VARS = {
  staffColumnWidth: '--schedule-staff-column-width',
  dayColumnMinWidth: '--schedule-day-column-min-width',
  headerHeight: '--schedule-header-height',
  rowMinHeight: '--schedule-row-min-height',
  hourWidth: '--schedule-hour-width',
} as const;

/** Generate inline style object with layout CSS variables */
export function getLayoutCSSVars(): React.CSSProperties {
  return {
    [LAYOUT_CSS_VARS.staffColumnWidth]: `${SCHEDULE_LAYOUT.STAFF_COLUMN_WIDTH}px`,
    [LAYOUT_CSS_VARS.dayColumnMinWidth]: `${SCHEDULE_LAYOUT.DAY_COLUMN_MIN_WIDTH}px`,
    [LAYOUT_CSS_VARS.headerHeight]: `${SCHEDULE_LAYOUT.HEADER_HEIGHT}px`,
    [LAYOUT_CSS_VARS.rowMinHeight]: `${SCHEDULE_LAYOUT.ROW_MIN_HEIGHT}px`,
    [LAYOUT_CSS_VARS.hourWidth]: `${SCHEDULE_LAYOUT.HOUR_WIDTH}px`,
  } as React.CSSProperties;
}
