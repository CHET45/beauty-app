// Light, warm "bronze & sand" palette. Elegant, modern, gender-neutral.
// Every key kept stable so the whole app reskins from this one object.
export const P = {
  // Surfaces
  bg: '#F6F1E9', // warm sand canvas
  surface: '#FFFFFF', // cards
  surfaceHover: '#FBF7F0', // hovered card
  surfaceEdit: '#FBF5EA', // card in edit mode
  surfaceSunken: '#F1EADE', // inset / input wells

  // Borders
  border: '#E7DFD1',
  borderHover: '#D8CAB4',
  borderEdit: '#D8B483',

  // Accent — warm bronze
  gold: '#9A6A3C',
  goldLight: '#825733', // deeper bronze, used for primary hover
  goldDim: '#D8C3A3', // soft bronze for muted icons / switch track
  goldBg: 'rgba(154,106,60,0.10)',
  goldStrong: '#7E5630', // strong bronze for headings / pricing
  onGold: '#FFF9F0', // text/icons sitting on a bronze fill

  // Text
  text: '#2C2720', // deep warm charcoal
  textSub: '#675F53', // secondary
  textMuted: '#9A9183', // tertiary / hints

  // Danger — refined terracotta
  danger: '#B24632',
  dangerLight: '#943421',
  dangerBg: 'rgba(178,70,50,0.10)',
  dangerBorder: 'rgba(178,70,50,0.28)',

  // Success — sage/forest
  activeGreen: '#3E7D5B',
  activeBg: 'rgba(62,125,91,0.12)',
  activeBorder: 'rgba(62,125,91,0.28)',

  // Info — slate blue
  info: '#3E6CA8',
  infoBg: 'rgba(62,108,168,0.12)',
  infoBorder: 'rgba(62,108,168,0.28)',

  // Inactive
  inactiveGray: '#B6AC9C',
  inactiveBg: '#EFE9DE',
  inactiveBorder: '#E1D9CB',

  // Scrim
  overlay: 'rgba(44,39,32,0.45)',
} as const;

// Font registry. Loaded in src/app/_layout.tsx via expo-font.
// Cormorant Garamond = display / brand voice; Inter = UI / body.
export const F = {
  body: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
  display: 'CormorantGaramond_600SemiBold',
  displayMedium: 'CormorantGaramond_500Medium',
  displayBold: 'CormorantGaramond_700Bold',
} as const;
