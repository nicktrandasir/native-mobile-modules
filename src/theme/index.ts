export const Colors = {
  background: '#0F0F14',
  surface: '#1A1A24',
  surfaceElevated: '#22222E',
  border: '#2E2E3E',

  primary: '#6C63FF',
  primaryLight: '#8B85FF',
  primaryDark: '#4A44CC',

  accent: '#FF6584',
  accentGreen: '#43D89E',
  accentOrange: '#FF9A3C',
  accentBlue: '#3CBBFF',
  accentPurple: '#C77DFF',

  text: '#F0F0F8',
  textSecondary: '#9090AA',
  textMuted: '#606070',

  success: '#43D89E',
  warning: '#FF9A3C',
  error: '#FF6584',

  white: '#FFFFFF',
  black: '#000000',
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const Radii = {
  sm: 8,
  md: 12,
  lg: 18,
  xl: 24,
  full: 9999,
};

export const Typography = {
  h1: { fontSize: 32, fontWeight: '700' as const, letterSpacing: -0.5 },
  h2: { fontSize: 24, fontWeight: '700' as const, letterSpacing: -0.3 },
  h3: { fontSize: 20, fontWeight: '600' as const },
  h4: { fontSize: 17, fontWeight: '600' as const },
  body: { fontSize: 15, fontWeight: '400' as const },
  bodySmall: { fontSize: 13, fontWeight: '400' as const },
  caption: { fontSize: 11, fontWeight: '500' as const, letterSpacing: 0.5 },
  mono: { fontSize: 13, fontFamily: 'Courier New' },
};

export const Shadows = {
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  glow: (color: string) => ({
    shadowColor: color,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 10,
  }),
};
