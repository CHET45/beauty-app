// Light "Quiet Luxury" palette (Stitch aesthetic_neutrality_2).
// Token names are kept stable from the previous dark theme to limit blast radius;
// only `input` and `onPrimary` were added for the light "Canvas and Sheet" model.
export const P = {
  // Canvas + surfaces (warm beige canvas, white "sheet" cards)
  bg: '#F6F1E9',
  surface: '#FFFFFF',
  surfaceHover: '#FBF7F0',
  surfaceEdit: '#FDF6EC',
  input: '#F1EADE', // sunken, "carved" input fill
  onPrimary: '#FFFFFF', // text/icons on bronze fills

  // Borders (champagne)
  border: '#E7DFD1',
  borderHover: '#D5C3B6',
  borderEdit: '#C9A06A',

  // Primary (warm bronze)
  gold: '#7E5226',
  goldLight: '#9A6A3C',
  goldDim: '#D9C4A4',
  goldBg: 'rgba(126,82,38,0.09)',

  // Text (graphite / charcoal)
  text: '#1F1B14',
  textSub: '#51443B',
  textMuted: '#837469',

  // Danger / cancelled (muted terracotta-red)
  danger: '#B3322A',
  dangerLight: '#C84A3C',
  dangerBg: 'rgba(179,50,42,0.10)',
  dangerBorder: 'rgba(179,50,42,0.28)',

  // Success / confirmed (muted sage)
  activeGreen: '#5F7A5C',
  activeBg: 'rgba(95,122,92,0.12)',
  activeBorder: 'rgba(95,122,92,0.28)',

  // Info / completed (muted slate)
  info: '#586A86',
  infoBg: 'rgba(88,106,134,0.12)',
  infoBorder: 'rgba(88,106,134,0.28)',

  // Inactive (greyed warm)
  inactiveGray: '#A2948A',
  inactiveBg: '#F0EBE3',
  inactiveBorder: '#E0D6C8',

  // Modal backdrop (DESIGN.md: semi-transparent dark tint)
  overlay: 'rgba(44,39,32,0.45)',
} as const;
