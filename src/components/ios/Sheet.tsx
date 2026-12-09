import { ReactNode, useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '../../theme';
import { AppText } from './AppText';

type Props = {
  visible: boolean;
  onClose: () => void;
  /** Titel in der Mitte der Sheet-Leiste */
  title: string;
  children: ReactNode;
};

/**
 * Sheet im iOS-Stil: kleinere Seite, die von unten über alles fährt.
 * Grauer Griff oben, Titel in der Mitte, „Abbrechen“ links.
 * Tippen auf den abgedunkelten Hintergrund schließt es.
 */
export function Sheet({ visible, onClose, title, children }: Props) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const progress = useRef(new Animated.Value(0)).current;
  const [mounted, setMounted] = useState(visible);

  useEffect(() => {
    if (visible) setMounted(true);
    Animated.timing(progress, { toValue: visible ? 1 : 0, duration: 280, useNativeDriver: false }).start(() => {
      if (!visible) setMounted(false);
    });
  }, [visible, progress]);

  if (!mounted) return null;

  return (
    <View style={StyleSheet.absoluteFill} accessibilityViewIsModal>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: theme.colors.overlay, opacity: progress }]}>
        <Pressable style={{ flex: 1 }} onPress={onClose} accessibilityLabel="Schließen" />
      </Animated.View>

      <Animated.View
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          maxHeight: height * 0.9,
          backgroundColor: theme.colors.systemGroupedBackground,
          borderTopLeftRadius: theme.radius.large,
          borderTopRightRadius: theme.radius.large,
          paddingBottom: insets.bottom + theme.spacing.xxl,
          transform: [{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [height, 0] }) }],
        }}
      >
        <View
          style={{
            alignSelf: 'center',
            width: theme.sizes.grabberWidth,
            height: theme.sizes.grabberHeight,
            borderRadius: theme.radius.pill,
            backgroundColor: theme.colors.grabber,
            marginTop: theme.spacing.xs + 1,
          }}
        />
        <View
          style={{
            height: theme.sizes.navBarHeight,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Pressable
            onPress={onClose}
            accessibilityRole="button"
            style={{
              position: 'absolute',
              left: 0,
              minHeight: theme.sizes.minTouchTarget,
              justifyContent: 'center',
              paddingHorizontal: theme.spacing.l,
            }}
          >
            <AppText color="tint">Abbrechen</AppText>
          </Pressable>
          <AppText variant="headline" accessibilityRole="header">
            {title}
          </AppText>
        </View>
        {children}
      </Animated.View>
    </View>
  );
}
