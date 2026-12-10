import { Pressable, View } from 'react-native';

import { useTheme } from '../../theme';
import { AppText } from './AppText';

type Props<T extends string> = {
  options: { value: T; label: string }[];
  selected: T | null;
  onChange: (value: T) => void;
};

/**
 * Segmented Control im iOS-Stil (UISegmentedControl): graue Kapsel,
 * das gewählte Segment liegt als helle Fläche darauf.
 */
export function SegmentedControl<T extends string>({ options, selected, onChange }: Props<T>) {
  const theme = useTheme();
  return (
    <View
      accessibilityRole="tablist"
      style={{
        flexDirection: 'row',
        height: theme.sizes.segmentHeight,
        padding: theme.spacing.xxs,
        borderRadius: theme.radius.small,
        backgroundColor: theme.colors.tertiarySystemFill,
      }}
    >
      {options.map((o) => {
        const on = o.value === selected;
        return (
          <Pressable
            key={o.value}
            onPress={() => onChange(o.value)}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            hitSlop={(theme.sizes.minTouchTarget - theme.sizes.segmentHeight) / 2}
            style={({ pressed }) => ({
              flex: 1,
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: theme.radius.small - theme.spacing.xxs,
              backgroundColor: on
                ? theme.dark
                  ? theme.colors.systemGray
                  : theme.colors.systemBackground
                : 'transparent',
              shadowColor: theme.colors.shadow,
              shadowOpacity: on ? 0.12 : 0,
              shadowRadius: theme.spacing.xs,
              shadowOffset: { width: 0, height: theme.spacing.xxs },
              opacity: pressed && !on ? 0.6 : 1,
            })}
          >
            <AppText variant="footnote" weight={on ? '600' : '500'}>
              {o.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}
