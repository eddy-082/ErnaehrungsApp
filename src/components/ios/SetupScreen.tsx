import { StatusBar } from 'expo-status-bar';
import { ReactNode } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '../../theme';
import { AppText } from './AppText';
import { PageDots } from './PageDots';

type BarAction = { title: string; onPress: () => void };

type Props = {
  /** „‹ Zurück“ links oben */
  onBack?: () => void;
  /** Aktion rechts oben, z. B. „Überspringen“ */
  rightAction?: BarAction;
  /** Seitenpunkte in der Mitte der Leiste */
  step?: { current: number; count: number };
  /** Bereich unten, der beim Scrollen stehen bleibt (Hauptbutton) */
  footer: ReactNode;
  children: ReactNode;
};

/**
 * Ganzseitige Einrichtungsseite wie beim Einrichten eines iPhones:
 * oben Zurück und Seitenpunkte, in der Mitte der Inhalt, unten der Hauptbutton.
 */
export function SetupScreen({ onBack, rightAction, step, footer, children }: Props) {
  const theme = useTheme();

  const barButton = (title: string, onPress: () => void, side: 'left' | 'right') => (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => ({
        position: 'absolute',
        [side]: 0,
        minHeight: theme.sizes.minTouchTarget,
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.spacing.xs,
        paddingHorizontal: theme.spacing.l,
        opacity: pressed ? 0.4 : 1,
      })}
    >
      {side === 'left' ? (
        <AppText variant="title2" color="tint" style={{ marginTop: -3 }}>
          ‹
        </AppText>
      ) : null}
      <AppText color="tint">{title}</AppText>
    </Pressable>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.systemGroupedBackground }}>
      <View style={{ height: theme.sizes.navBarHeight, justifyContent: 'center' }}>
        {step ? <PageDots current={step.current} count={step.count} /> : null}
        {onBack ? barButton('Zurück', onBack, 'left') : null}
        {rightAction ? barButton(rightAction.title, rightAction.onPress, 'right') : null}
      </View>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: theme.spacing.xxl }}
        keyboardShouldPersistTaps="handled"
      >
        {children}
      </ScrollView>
      <View
        style={{
          paddingHorizontal: theme.spacing.l,
          paddingTop: theme.spacing.m,
          paddingBottom: theme.spacing.l,
          gap: theme.spacing.xs,
        }}
      >
        {footer}
      </View>
      <StatusBar style={theme.dark ? 'light' : 'dark'} />
    </SafeAreaView>
  );
}
