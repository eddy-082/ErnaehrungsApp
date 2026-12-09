import { Pressable, View } from 'react-native';

import { useTheme } from '../../theme';
import { Symbol, SymbolName } from './Symbol';

type Props = {
  /** Symbol im Button, Standard: Plus */
  symbol?: SymbolName;
  /** Wird von VoiceOver vorgelesen, z. B. "Hinzufügen" */
  accessibilityLabel: string;
  onPress?: () => void;
};

/**
 * Runder, schwebender Button unten rechts über der Tab Bar.
 * Akzentfarbe, weißes Symbol, leichter Schatten. Immer sichtbar.
 */
export function FloatingButton({ symbol = 'plus', accessibilityLabel, onPress }: Props) {
  const theme = useTheme();
  const size = theme.sizes.floatingButton;

  return (
    <View
      pointerEvents="box-none"
      style={{ position: 'absolute', right: theme.spacing.l, bottom: theme.spacing.l }}
    >
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        style={({ pressed }) => ({
          width: size,
          height: size,
          borderRadius: theme.radius.pill,
          backgroundColor: theme.colors.tint,
          alignItems: 'center',
          justifyContent: 'center',
          opacity: pressed ? 0.8 : 1,
          transform: [{ scale: pressed ? 0.95 : 1 }],
          shadowColor: theme.colors.shadow,
          shadowOpacity: 0.25,
          shadowRadius: 8,
          shadowOffset: { width: 0, height: 4 },
          elevation: 6,
        })}
      >
        <Symbol name={symbol} size={theme.spacing.xxxl - theme.spacing.xs} color="#FFFFFF" />
      </Pressable>
    </View>
  );
}
