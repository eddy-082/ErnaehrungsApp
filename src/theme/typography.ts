// iOS-Textstile (Dynamic Type, Größe "Large" = Standard).
// Quelle: https://developer.apple.com/design/human-interface-guidelines/typography
import { Platform, TextStyle } from 'react-native';

// Auf iOS ist die Systemschrift automatisch SF Pro.
// Im Browser nutzen wir den Apple-Systemschrift-Stack.
export const systemFont = Platform.select({
  web: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", "Helvetica Neue", Helvetica, Arial, sans-serif',
  default: undefined,
});

const style = (
  fontSize: number,
  lineHeight: number,
  fontWeight: TextStyle['fontWeight'],
  letterSpacing: number,
): TextStyle => ({ fontFamily: systemFont, fontSize, lineHeight, fontWeight, letterSpacing });

export const typography = {
  largeTitle: style(34, 41, '700', 0.37), // Large Title (Bildschirmtitel)
  title1: style(28, 34, '400', 0.36),
  title2: style(22, 28, '400', 0.35),
  title3: style(20, 25, '400', 0.38),
  headline: style(17, 22, '600', -0.41), // Navigationsleisten-Titel, Hervorhebung
  body: style(17, 22, '400', -0.41), // Standardtext, Listenzellen
  callout: style(16, 21, '400', -0.32),
  subheadline: style(15, 20, '400', -0.24),
  footnote: style(13, 18, '400', -0.08), // Abschnitts-Kopf/-Fuß in Listen
  caption1: style(12, 16, '400', 0),
  caption2: style(11, 13, '400', 0.07),
  heroEmoji: style(56, 68, '400', 0), // großes Emoji als Illustration (Onboarding)
  tabBarLabel: style(10, 12, '500', 0.12), // Beschriftung unter den Tab-Bar-Symbolen
} as const;

export type TypographyVariant = keyof typeof typography;
