export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

// Small, Notion-like corners.
export const radius = {
  sm: 4,
  md: 6,
  pill: 999,
} as const;

// Keeps screens readable on wide desktop windows.
export const maxContentWidth = 720;

// Side menu: from this window width on (web) it stays open.
export const sidebarBreakpoint = 900;
export const sidebarWidth = 260;
