import { ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { useTheme } from '../../theme';
import { AppText } from './AppText';

type Props = {
  title: string;
  /** Zweite Zeile in Grau unter dem Titel */
  subtitle?: string;
  /** Wert rechts in Grau (z. B. "Vegetarisch") */
  value?: string;
  /** Icon-Kachel oder anderes Element links */
  leading?: ReactNode;
  /** Element rechts statt Wert/Pfeil (z. B. ein Switch) */
  trailing?: ReactNode;
  /** Macht die Zeile antippbar und zeigt den Pfeil › */
  onPress?: () => void;
  /** Roter Text für Aktionen wie "Löschen" (ohne Pfeil) */
  destructive?: boolean;
  /** Auswahlliste: Häkchen rechts in Akzentfarbe, wenn true (wie in den iOS-Einstellungen) */
  checked?: boolean;
};

/** Eine Zeile in einer <ListSection>, mindestens 44 pt hoch. */
export function ListRow({ title, subtitle, value, leading, trailing, onPress, destructive, checked }: Props) {
  const theme = useTheme();

  const rowStyle = {
    minHeight: theme.sizes.listRowMinHeight,
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    paddingHorizontal: theme.spacing.l,
    paddingVertical: theme.spacing.m - 1,
    gap: theme.spacing.m,
  };

  const content = (
    <>
      {leading}
      <View style={{ flex: 1 }}>
        <AppText color={destructive ? 'systemRed' : 'label'}>{title}</AppText>
        {subtitle ? (
          <AppText variant="subheadline" color="secondaryLabel">
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {trailing ?? (value ? <AppText color="secondaryLabel">{value}</AppText> : null)}
      {checked ? (
        <AppText color="tint" weight="600">
          ✓
        </AppText>
      ) : null}
      {onPress && !trailing && !destructive && checked === undefined ? (
        <AppText variant="body" color="tertiaryLabel" weight="600">
          ›
        </AppText>
      ) : null}
    </>
  );

  // Nicht antippbare Zeilen sind eine einfache View, damit z. B. ein Schalter darin bedienbar bleibt
  if (!onPress) return <View style={rowStyle}>{content}</View>;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={checked === undefined ? undefined : { selected: checked }}
      style={({ pressed }) => [rowStyle, { backgroundColor: pressed ? theme.colors.systemFill : 'transparent' }]}
    >
      {content}
    </Pressable>
  );
}

type IconProps =
  | { symbol: string; color: string; emoji?: undefined }
  | { emoji: string; color: string; symbol?: undefined };

/**
 * Icon-Kachel links in einer Zeile (wie in den iOS-Einstellungen).
 * symbol: weißes Zeichen auf farbiger Kachel.
 * emoji: buntes Emoji auf zart eingefärbter Kachel (Farbe mit 15 % Deckkraft).
 */
export function ListIcon({ symbol, emoji, color }: IconProps) {
  const theme = useTheme();
  const size = theme.sizes.listIconSize;
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: 7,
        backgroundColor: emoji ? `${color}26` : color,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <AppText variant="subheadline" style={emoji ? undefined : { color: '#FFFFFF' }}>
        {emoji ?? symbol}
      </AppText>
    </View>
  );
}

type RemoveProps = { onPress: () => void; accessibilityLabel: string };

/** Rotes Minus im Kreis zum Entfernen einer Zeile (wie im iOS-Bearbeiten-Modus). */
export function RemoveButton({ onPress, accessibilityLabel }: RemoveProps) {
  const theme = useTheme();
  const size = theme.spacing.xl + theme.spacing.xxs;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => ({
        width: theme.sizes.minTouchTarget,
        height: theme.sizes.minTouchTarget,
        marginRight: -theme.spacing.m,
        alignItems: 'center',
        justifyContent: 'center',
        opacity: pressed ? 0.6 : 1,
      })}
    >
      <View
        style={{
          width: size,
          height: size,
          borderRadius: theme.radius.pill,
          backgroundColor: theme.colors.systemRed,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <View style={{ width: size / 2, height: theme.spacing.xxs, borderRadius: 1, backgroundColor: '#FFFFFF' }} />
      </View>
    </Pressable>
  );
}

type SwapProps = { onPress: () => void; accessibilityLabel: string };

/** Runder Pfeil in Akzentfarbe zum Austauschen einer Zeile (z. B. „anderes Gericht“). */
export function SwapButton({ onPress, accessibilityLabel }: SwapProps) {
  const theme = useTheme();
  const size = theme.spacing.xl + theme.spacing.xxs;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => ({
        width: theme.sizes.minTouchTarget,
        height: theme.sizes.minTouchTarget,
        alignItems: 'center',
        justifyContent: 'center',
        opacity: pressed ? 0.4 : 1,
      })}
    >
      <View
        style={{
          width: size,
          height: size,
          borderRadius: theme.radius.pill,
          backgroundColor: `${theme.colors.tint}26`,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <AppText variant="subheadline" color="tint" weight="700">
          ↻
        </AppText>
      </View>
    </Pressable>
  );
}
