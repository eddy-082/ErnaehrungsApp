import { Pressable } from 'react-native';

import { useTheme } from '../../theme';
import { AppText } from './AppText';

type Props = {
  title: string;
  onPress?: () => void;
  /**
   * filled: farbiger Hauptbutton (eine Hauptaktion pro Bildschirm)
   * tinted: hell eingefärbter Nebenbutton
   * plain:  nur farbiger Text (wie ein Link)
   */
  variant?: 'filled' | 'tinted' | 'plain';
  destructive?: boolean;
  disabled?: boolean;
};

/** Button im iOS-Stil (abgerundet, 50 pt hoch, Text in Headline). */
export function Button({ title, onPress, variant = 'filled', destructive, disabled }: Props) {
  const theme = useTheme();
  const accent = destructive ? theme.colors.systemRed : theme.colors.tint;

  // tinted = Akzentfarbe mit 15 % Deckkraft (Hex-Alpha 26)
  const backgroundColor =
    variant === 'filled' ? accent : variant === 'tinted' ? `${accent}26` : 'transparent';
  const textColor = variant === 'filled' ? '#FFFFFF' : accent;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      style={({ pressed }) => ({
        minHeight: variant === 'plain' ? theme.sizes.minTouchTarget : theme.sizes.buttonHeight,
        borderRadius: theme.radius.large,
        backgroundColor,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: theme.spacing.xl,
        opacity: disabled ? 0.4 : pressed ? 0.7 : 1,
      })}
    >
      <AppText variant="headline" style={{ color: textColor }}>
        {title}
      </AppText>
    </Pressable>
  );
}
