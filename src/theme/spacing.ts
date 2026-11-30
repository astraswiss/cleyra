export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

// Soft corners: sm rows, md fields, lg cards and groups, xl panels, pill buttons.
export const radius = {
  sm: 10,
  md: 14,
  lg: 22,
  xl: 28, // panels and dialogs
  pill: 999,
} as const;

// Height of the round buttons: `bar` at the top, `action` at the bottom.
export const controlSize = {
  bar: 44,
  action: 52,
} as const;

// Soft shadow of everything that floats above the content.
export const shadow = {
  floating: '0px 2px 14px rgba(0, 0, 0, 0.08)',
} as const;

// Length of the fade between the scrolling content and a fixed bar.
export const fadeHeight = spacing.lg;

// Keeps screens readable on wide desktop windows.
export const maxContentWidth = 720;
// Login, onboarding and messages: a narrower column, centred on desktop.
export const narrowContentWidth = 440;
export const narrowContentHeight = 560;

// Side menu: from this window width on (web) it stays open.
export const sidebarBreakpoint = 900;
export const sidebarWidth = 260;
