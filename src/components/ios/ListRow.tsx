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
};

/** Eine Zeile in einer <ListSection>, mindestens 44 pt hoch. */
export function ListRow({ title, subtitle, value, leading, trailing, onPress, destructive }: Props) {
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
      {trailing ??
        (value ? <AppText color="secondaryLabel">{value}</AppText> : null)}
      {onPress && !trailing && !destructive ? (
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
      style={({ pressed }) => [rowStyle, { backgroundColor: pressed ? theme.colors.systemFill : 'transparent' }]}
    >
      {content}
    </Pressable>
  );
}

type IconProps = { symbol: string; color: string };

/** Farbige Icon-Kachel links in einer Zeile (wie in den iOS-Einstellungen). */
export function ListIcon({ symbol, color }: IconProps) {
  const theme = useTheme();
  const size = theme.sizes.listIconSize;
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: 7,
        backgroundColor: color,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <AppText variant="subheadline" style={{ color: '#FFFFFF' }}>
        {symbol}
      </AppText>
    </View>
  );
}
