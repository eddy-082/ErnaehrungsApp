// Zentrale iOS-Designvorgabe der App.
// Alle Bildschirme und Bausteine holen Farben, Schriften und Abstände nur von hier.
import { useColorScheme } from 'react-native';

import { ColorTokens, darkColors, lightColors } from './colors';
import { radius, sizes, spacing } from './metrics';
import { typography } from './typography';

export { darkColors, lightColors, radius, sizes, spacing, typography };
export type { ColorTokens };
export type { TypographyVariant } from './typography';

export type Theme = {
  dark: boolean;
  colors: ColorTokens;
  typography: typeof typography;
  spacing: typeof spacing;
  radius: typeof radius;
  sizes: typeof sizes;
};

// Liefert das Theme passend zu Hell-/Dunkelmodus.
// Solange app.json "userInterfaceStyle": "light" setzt, ist es immer hell.
export function useTheme(): Theme {
  const dark = useColorScheme() === 'dark';
  return {
    dark,
    colors: dark ? darkColors : lightColors,
    typography,
    spacing,
    radius,
    sizes,
  };
}
