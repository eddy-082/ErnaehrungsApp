import { ReactNode, useEffect, useRef, useState } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '../../theme';
import { AppText } from './AppText';

type BarAction = {
  title: string;
  onPress: () => void;
  /** Fett, wie „Fertig“ bei iOS */
  bold?: boolean;
  disabled?: boolean;
};

type Props = {
  visible: boolean;
  onClose: () => void;
  /** Titel in der Mitte der Sheet-Leiste */
  title: string;
  /**
   * medium: so hoch wie der Inhalt (für kurze Auswahlen)
   * large: fast ganze Bildschirmhöhe, Inhalt scrollt (für Eingaben)
   */
  size?: 'medium' | 'large';
  /** Links in der Leiste, Standard: „Abbrechen“ (schließt); null = nichts */
  leftAction?: BarAction | null;
  /** Rechts in der Leiste, z. B. „Fertig“ */
  rightAction?: BarAction;
  /** Bereich unten, der beim Scrollen stehen bleibt (z. B. Hauptbutton) */
  footer?: ReactNode;
  children: ReactNode;
};

/**
 * Sheet im iOS-Stil: Seite, die von unten über alles fährt.
 * Grauer Griff oben, Titel in der Mitte, Aktionen links/rechts.
 * Tippen auf den abgedunkelten Hintergrund schließt es.
 */
export function Sheet({ visible, onClose, title, size = 'medium', leftAction, rightAction, footer, children }: Props) {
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

  const left = leftAction === null ? null : (leftAction ?? { title: 'Abbrechen', onPress: onClose });
  const large = size === 'large';

  const barButton = (action: BarAction, side: 'left' | 'right') => (
    <Pressable
      onPress={action.onPress}
      disabled={action.disabled}
      accessibilityRole="button"
      style={{
        position: 'absolute',
        [side]: 0,
        minHeight: theme.sizes.minTouchTarget,
        justifyContent: 'center',
        paddingHorizontal: theme.spacing.l,
        opacity: action.disabled ? 0.4 : 1,
      }}
    >
      <AppText color="tint" weight={action.bold ? '600' : undefined}>
        {action.title}
      </AppText>
    </Pressable>
  );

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
          ...(large ? { top: insets.top + theme.spacing.s } : { maxHeight: height * 0.9 }),
          backgroundColor: theme.colors.systemGroupedBackground,
          borderTopLeftRadius: theme.radius.large,
          borderTopRightRadius: theme.radius.large,
          overflow: 'hidden',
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
          {left ? barButton(left, 'left') : null}
          <AppText variant="headline" accessibilityRole="header">
            {title}
          </AppText>
          {rightAction ? barButton(rightAction, 'right') : null}
        </View>

        <ScrollView
          style={large ? { flex: 1 } : undefined}
          contentContainerStyle={{ paddingBottom: footer ? theme.spacing.l : insets.bottom + theme.spacing.xxl }}
          keyboardShouldPersistTaps="handled"
        >
          {children}
        </ScrollView>

        {footer ? (
          <View
            style={{
              paddingHorizontal: theme.spacing.l,
              paddingTop: theme.spacing.m,
              paddingBottom: insets.bottom + theme.spacing.l,
              borderTopWidth: theme.sizes.separatorWidth,
              borderTopColor: theme.colors.separator,
              backgroundColor: theme.colors.systemGroupedBackground,
            }}
          >
            {footer}
          </View>
        ) : null}
      </Animated.View>
    </View>
  );
}
