import { vars } from 'nativewind';
import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { useColorScheme, View } from 'react-native';
import { useSettings } from '@/store/settings';
import {
  decorGradients,
  palettes,
  shadows,
  textGradients,
  type Palette,
  type Scheme,
} from './tokens';

/** `#5B4CF5` -> `91 76 245`, the form Tailwind needs for opacity modifiers like `bg-primary/20`. */
const toChannels = (hex: string) =>
  [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16)).join(' ');

const toCssVars = (palette: Palette) =>
  vars(
    Object.fromEntries(
      Object.entries(palette).map(([name, hex]) => [`--color-${name}`, toChannels(hex)]),
    ),
  );

const cssVars = { light: toCssVars(palettes.light), dark: toCssVars(palettes.dark) };

const buildTheme = (scheme: Scheme) => ({
  scheme,
  colors: palettes[scheme],
  decorGradient: decorGradients[scheme],
  textGradient: textGradients[scheme],
  shadows: shadows[scheme],
});
export type Theme = ReturnType<typeof buildTheme>;

const ThemeContext = createContext<Theme>(buildTheme('light'));

/** Raw values, for APIs that can't take a class name (icons, gradients, navigation). */
export const useTheme = () => useContext(ThemeContext);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const system = useColorScheme();
  const mode = useSettings((state) => state.themeMode);
  const scheme: Scheme = mode === 'system' ? (system === 'dark' ? 'dark' : 'light') : mode;
  const theme = useMemo(() => buildTheme(scheme), [scheme]);

  return (
    <ThemeContext.Provider value={theme}>
      <View style={[{ flex: 1 }, cssVars[scheme]]}>{children}</View>
    </ThemeContext.Provider>
  );
}
