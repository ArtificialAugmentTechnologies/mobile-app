/**
 * Design tokens: the only place raw colours, sizes and fonts are defined.
 *
 * Palette colours are the brand values. Several of them (gold, teal, green…) are too light to read
 * as text, so each also has a `…Soft` background and a `…Text` colour that pass WCAG AA.
 * `__tests__/contrast.test.ts` enforces every pair.
 */
const light = {
  primary: '#5B4CF5',
  onPrimary: '#FFFFFF',
  primarySoft: '#ECEAFE',
  primaryText: '#4A3BE0',
  secondary: '#0FB5A6',
  onSecondary: '#0F1222',
  secondarySoft: '#E2F7F5',
  secondaryText: '#0B6B62',
  accent: '#F5A524',
  onAccent: '#0F1222',
  accentSoft: '#FEF4DF',
  accentText: '#8A5200',
  background: '#F7F8FC',
  surface: '#FFFFFF',
  surfaceAlt: '#EEF0FA',
  /** The raised, selected part of a control that sits on `surfaceAlt`. */
  surfaceRaised: '#FFFFFF',
  textPrimary: '#0F1222',
  textSecondary: '#5E6478',
  border: '#E3E6F0',
  borderStrong: '#868CA3',
  success: '#16A34A',
  successSoft: '#E7F6EC',
  successText: '#166534',
  warning: '#D97706',
  warningSoft: '#FEF3E2',
  warningText: '#92400E',
  error: '#E11D48',
  onError: '#FFFFFF',
  errorSoft: '#FDE8ED',
  errorText: '#BE123C',
  info: '#2563EB',
  infoSoft: '#E8EFFE',
  infoText: '#1D4ED8',
};

export type ColorToken = keyof typeof light;
export type Palette = Record<ColorToken, string>;

const dark: Palette = {
  primary: '#7C70FF',
  onPrimary: '#0B0D17',
  primarySoft: '#221F45',
  primaryText: '#A9A1FF',
  secondary: '#2DD4BF',
  onSecondary: '#0B0D17',
  secondarySoft: '#112B2E',
  secondaryText: '#2DD4BF',
  accent: '#FBBF24',
  onAccent: '#0B0D17',
  accentSoft: '#2E2614',
  accentText: '#FBBF24',
  background: '#0B0D17',
  surface: '#151827',
  surfaceAlt: '#1E2235',
  surfaceRaised: '#363C5A',
  textPrimary: '#F2F3FA',
  textSecondary: '#9AA0B8',
  border: '#2A2F45',
  borderStrong: '#6F769A',
  success: '#22C55E',
  successSoft: '#12291F',
  successText: '#4ADE80',
  warning: '#F59E0B',
  warningSoft: '#2E2314',
  warningText: '#FBBF24',
  error: '#FB7185',
  onError: '#0B0D17',
  errorSoft: '#331A26',
  errorText: '#FDA4AF',
  info: '#60A5FA',
  infoSoft: '#182743',
  infoText: '#93C5FD',
};

export const palettes = { light, dark } satisfies Record<string, Palette>;
export type Scheme = keyof typeof palettes;

type Gradient = readonly [string, string];

/** Brand gradients, for decoration only: white text on the violet end fails AA. */
export const decorGradients: Record<Scheme, Gradient> = {
  light: ['#5B4CF5', '#8B5CF6'],
  dark: ['#6D5EFF', '#A78BFA'],
};

/** Same hues, slightly deeper, for anywhere `onGradient` text sits on top. */
export const textGradients: Record<Scheme, Gradient> = {
  light: ['#5B4CF5', '#7C4DF0'],
  dark: ['#5A4BEE', '#7A4FE8'],
};
export const onGradient = '#FFFFFF';

/** Text and icons placed on a vertical's accent colour, in either theme. */
export const onVerticalAccent = '#0F1222';

/** Illustration colours for the role cards and onboarding. Carry `onVerticalAccent` icons. */
export const roleAccents = {
  worker: '#A78BFA',
  business: '#FF6B5E',
  customer: '#0FB5A6',
  partner: '#0EA5E9',
} as const;

/** 4-pt scale: key × 4 = dp. */
export const spacing = {
  0: 0,
  0.5: 2,
  1: 4,
  1.5: 6,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  7: 28,
  8: 32,
  10: 40,
  12: 48,
  14: 56,
  16: 64,
  20: 80,
  24: 96,
} as const;

export const radii = { sm: 12, md: 16, lg: 20, xl: 24, full: 999 } as const;

export const MIN_TOUCH = 48;

export const shadows: Record<Scheme, { card: string; raised: string }> = {
  light: {
    card: '0px 4px 16px rgba(15, 18, 34, 0.06)',
    raised: '0px 10px 28px rgba(15, 18, 34, 0.14)',
  },
  dark: {
    card: '0px 4px 16px rgba(0, 0, 0, 0.28)',
    raised: '0px 10px 28px rgba(0, 0, 0, 0.48)',
  },
};

export type FontWeight = 'regular' | 'medium' | 'semibold' | 'bold' | 'extrabold';

export const typeScale = {
  display: { size: 32, line: 40, weight: 'extrabold', heading: true },
  h1: { size: 26, line: 34, weight: 'extrabold', heading: true },
  h2: { size: 21, line: 28, weight: 'bold', heading: true },
  h3: { size: 17, line: 24, weight: 'bold', heading: true },
  body: { size: 15, line: 22, weight: 'regular', heading: false },
  bodyStrong: { size: 15, line: 22, weight: 'semibold', heading: false },
  button: { size: 16, line: 22, weight: 'semibold', heading: false },
  label: { size: 13, line: 18, weight: 'medium', heading: false },
  price: { size: 18, line: 24, weight: 'semibold', heading: false },
  priceLarge: { size: 26, line: 34, weight: 'semibold', heading: false },
  caption: { size: 12, line: 17, weight: 'regular', heading: false },
} as const satisfies Record<
  string,
  { size: number; line: number; weight: FontWeight; heading: boolean }
>;
export type TextVariant = keyof typeof typeScale;
