import { Platform, TextStyle } from 'react-native';

export const colors = {
  // Surfaces (dark-mode only iOS hierarchy)
  cinema: '#000000',
  page: '#0A0A0C',
  surface: '#141619',
  elevated: '#1C1C1E',
  inset: '#2C2C2E',
  insetPressed: '#3A3A3C',
  hairline: 'rgba(255, 255, 255, 0.10)',
  hairlineStrong: 'rgba(255, 255, 255, 0.16)',

  // Ink
  ink: '#FFFFFF',
  inkSecondary: 'rgba(255, 255, 255, 0.62)',
  inkMuted: 'rgba(255, 255, 255, 0.38)',
  inkOnLight: '#000000',

  // Signature accent
  coral: '#FF4D4D',
  coralTint: 'rgba(255, 77, 77, 0.16)',
  coralBorder: 'rgba(255, 77, 77, 0.42)',

  // Strictly scoped utility accents
  cobalt: '#2563EB', // Wallet passes & auth CTA only
  cobaltDark: '#1D4ED8',
  cobaltTint: 'rgba(37, 99, 235, 0.22)',

  green: '#30D158', // Ready / on-pace & iOS switch active only
  greenTint: 'rgba(48, 209, 88, 0.16)',

  yuzu: '#FFD60A', // Spoiler-gated states & saved bookmarks only
  yuzuTint: 'rgba(255, 214, 10, 0.14)',
  yuzuBorder: 'rgba(255, 214, 10, 0.48)',

  // Glass layers
  glassBg: 'rgba(28, 28, 30, 0.62)',
  glassControl: 'rgba(255, 255, 255, 0.14)',
  glassHighlight: 'rgba(255, 255, 255, 0.20)',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 22,
  xxl: 32,
  dockClearance: 112,
} as const;

export const radii = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 22,
  pill: 9999,
} as const;

export const fontWeights = {
  regular: '400' as const,
  medium: '500' as const,
  semibold: '500' as const,
};

export const fonts = {
  wordmark: 'Gravis',
  mono: Platform.select({
    ios: 'Menlo',
    android: 'monospace',
    default: 'monospace',
  }),
};

export const typography: Record<string, TextStyle> = {
  wordmark: {
    fontFamily: fonts.wordmark,
    fontWeight: fontWeights.regular,
    fontSize: 23,
    letterSpacing: -0.45,
    color: colors.ink,
  },
  display: {
    fontWeight: fontWeights.semibold,
    fontSize: 32,
    lineHeight: 34,
    letterSpacing: -0.96,
    color: colors.ink,
  },
  title: {
    fontWeight: fontWeights.semibold,
    fontSize: 22,
    lineHeight: 26,
    letterSpacing: -0.55,
    color: colors.ink,
  },
  section: {
    fontWeight: fontWeights.medium,
    fontSize: 17,
    lineHeight: 22,
    letterSpacing: -0.25,
    color: colors.ink,
  },
  body: {
    fontWeight: fontWeights.regular,
    fontSize: 15,
    lineHeight: 22,
    color: colors.ink,
  },
  bodyMedium: {
    fontWeight: fontWeights.medium,
    fontSize: 15,
    lineHeight: 21,
    color: colors.ink,
  },
  subhead: {
    fontWeight: fontWeights.regular,
    fontSize: 14,
    lineHeight: 20,
    color: colors.inkSecondary,
  },
  caption: {
    fontWeight: fontWeights.medium,
    fontSize: 12,
    lineHeight: 16,
    color: colors.inkSecondary,
  },
  micro: {
    fontWeight: fontWeights.medium,
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 0.4,
    color: colors.inkMuted,
  },
  mono: {
    fontFamily: fonts.mono,
    fontWeight: fontWeights.medium,
    fontSize: 12,
    lineHeight: 16,
    fontVariant: ['tabular-nums'],
    color: colors.ink,
  },
};
