import { useEffect, useRef } from 'react';
import { Animated, Pressable } from 'react-native';

import { useTheme } from '../../theme';

type Props = {
  value: boolean;
  onValueChange: (value: boolean) => void;
  accessibilityLabel?: string;
};

/** Ein/Aus-Schalter im iOS-Stil (51 × 31 pt, grün wenn an). */
export function Switch({ value, onValueChange, accessibilityLabel }: Props) {
  const theme = useTheme();
  const { switchWidth, switchHeight } = theme.sizes;
  const knob = switchHeight - 4;
  const anim = useRef(new Animated.Value(value ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(anim, { toValue: value ? 1 : 0, duration: 200, useNativeDriver: false }).start();
  }, [value, anim]);

  return (
    <Pressable
      onPress={() => onValueChange(!value)}
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked: value }}
      hitSlop={(theme.sizes.minTouchTarget - switchHeight) / 2}
    >
      <Animated.View
        style={{
          width: switchWidth,
          height: switchHeight,
          borderRadius: theme.radius.pill,
          padding: 2,
          backgroundColor: anim.interpolate({
            inputRange: [0, 1],
            outputRange: [theme.colors.systemFill, theme.colors.systemGreen],
          }),
        }}
      >
        <Animated.View
          style={{
            width: knob,
            height: knob,
            borderRadius: theme.radius.pill,
            backgroundColor: '#FFFFFF',
            shadowColor: theme.colors.shadow,
            shadowOpacity: 0.15,
            shadowRadius: 4,
            shadowOffset: { width: 0, height: 2 },
            transform: [{ translateX: anim.interpolate({ inputRange: [0, 1], outputRange: [0, switchWidth - knob - 4] }) }],
          }}
        />
      </Animated.View>
    </Pressable>
  );
}
