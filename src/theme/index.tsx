// Zentrale iOS-Designvorgabe der App.
// Alle Bildschirme und Bausteine holen Farben, Schriften und Abstände nur von hier.
import { ReactNode, createContext, useContext, useState } from 'react';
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

type Appearance = { dark: boolean; setDark: (dark: boolean) => void };

const AppearanceContext = createContext<Appearance | null>(null);

/**
 * Hält fest, ob die App hell oder dunkel ist. Startet wie das System,
 * lässt sich dann über den Schalter in den Einstellungen umstellen.
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const system = useColorScheme() === 'dark';
  const [override, setOverride] = useState<boolean | null>(null);
  const value: Appearance = { dark: override ?? system, setDark: setOverride };
  return <AppearanceContext.Provider value={value}>{children}</AppearanceContext.Provider>;
}

/** Hell-/Dunkelmodus lesen und umschalten (für den Schalter in den Einstellungen). */
export function useAppearance(): Appearance {
  const ctx = useContext(AppearanceContext);
  const system = useColorScheme() === 'dark';
  return ctx ?? { dark: system, setDark: () => {} };
}

// Liefert das Theme passend zu Hell-/Dunkelmodus.
export function useTheme(): Theme {
  const { dark } = useAppearance();
  return {
    dark,
    colors: dark ? darkColors : lightColors,
    typography,
    spacing,
    radius,
    sizes,
  };
}
