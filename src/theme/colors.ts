// Warm off-white screens, white elements on top, black as the only accent.
// Rules: CLAUDE.md, section "Design".
export const colors = {
  background: '#F9F9F7',
  // The same colour, see-through: fades under the fixed bars.
  backgroundVeil: 'rgba(249, 249, 247, 0.97)',
  backgroundClear: 'rgba(249, 249, 247, 0)',
  scrim: 'rgba(249, 249, 247, 0.65)', // over the screen next to the open side menu
  surface: '#FFFFFF', // cards, groups, fields, floating buttons
  surfaceMuted: '#F1F0EC', // side menu, pressed states, small hints
  surfaceActive: '#E8E6E1', // current item in the side menu, days with jobs
  border: '#E7E5DF',
  text: '#1F1E1C',
  textMuted: '#75736D',
  accent: '#262624',
  onAccent: '#FFFFFF',
  danger: '#C93C37',
  backdrop: 'rgba(15, 15, 15, 0.3)', // behind dialogs
} as const;
