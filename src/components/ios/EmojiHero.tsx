import { View } from 'react-native';

import { useTheme } from '../../theme';
import { AppText } from './AppText';

type Props = {
  emoji: string;
  /** Farbe des Kreises (wird zart eingefärbt) */
  color: string;
  title: string;
  subtitle?: string;
};

/**
 * Kopfbereich für Einrichtungs- und Willkommensseiten (wie bei iOS-Setup-Seiten):
 * großes Emoji im farbigen Kreis, darunter Titel und kurzer Erklärtext, zentriert.
 */
export function EmojiHero({ emoji, color, title, subtitle }: Props) {
  const theme = useTheme();
  const size = theme.sizes.hero;
  return (
    <View
      style={{
        alignItems: 'center',
        paddingHorizontal: theme.spacing.xxxl,
        paddingTop: theme.spacing.xxl,
        gap: theme.spacing.s,
      }}
    >
      <View
        style={{
          width: size,
          height: size,
          borderRadius: theme.radius.pill,
          backgroundColor: `${color}26`,
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: theme.spacing.m,
        }}
      >
        <AppText variant="heroEmoji">{emoji}</AppText>
      </View>
      <AppText variant="title1" weight="700" accessibilityRole="header" style={{ textAlign: 'center' }}>
        {title}
      </AppText>
      {subtitle ? (
        <AppText color="secondaryLabel" style={{ textAlign: 'center' }}>
          {subtitle}
        </AppText>
      ) : null}
    </View>
  );
}
