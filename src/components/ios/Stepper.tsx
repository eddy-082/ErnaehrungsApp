import { Pressable, View } from 'react-native';

import { useTheme } from '../../theme';
import { AppText } from './AppText';

type Props = {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Für VoiceOver, z. B. "Tage" */
  accessibilityLabel?: string;
};

/** Plus/Minus-Regler im iOS-Stil (UIStepper): graue Kapsel mit zwei Hälften. */
export function Stepper({ value, onChange, min = 0, max = 99, step = 1, accessibilityLabel }: Props) {
  const theme = useTheme();
  const { stepperWidth, stepperHeight } = theme.sizes;

  const half = (symbol: string, next: number, enabled: boolean, label: string) => (
    <Pressable
      onPress={() => onChange(next)}
      disabled={!enabled}
      accessibilityRole="button"
      accessibilityLabel={`${accessibilityLabel ?? ''} ${label}`.trim()}
      hitSlop={(theme.sizes.minTouchTarget - stepperHeight) / 2}
      style={({ pressed }) => ({
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: pressed ? theme.colors.systemFill : 'transparent',
      })}
    >
      <AppText variant="title3" color={enabled ? 'label' : 'tertiaryLabel'}>
        {symbol}
      </AppText>
    </Pressable>
  );

  return (
    <View
      style={{
        width: stepperWidth,
        height: stepperHeight,
        borderRadius: theme.radius.small,
        backgroundColor: theme.colors.tertiarySystemFill,
        flexDirection: 'row',
        overflow: 'hidden',
      }}
    >
      {half('−', Math.max(min, value - step), value > min, 'weniger')}
      <View style={{ width: 1, marginVertical: theme.spacing.s, backgroundColor: theme.colors.separator }} />
      {half('+', Math.min(max, value + step), value < max, 'mehr')}
    </View>
  );
}
