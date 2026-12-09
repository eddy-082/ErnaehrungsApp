import { StatusBar } from 'expo-status-bar';
import { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '../../theme';
import { AppText } from './AppText';

type Props = {
  /** Großer iOS-Titel oben links (Large Title) */
  title?: string;
  /** Kleine graue Zeile über dem Titel, z. B. das heutige Datum */
  overline?: string;
  children?: ReactNode;
  /** grouped (grau, für Listen) oder plain (weiß) */
  background?: 'grouped' | 'plain';
  /**
   * Unterseite (Push-Navigation): zeigt oben eine Navigationsleiste mit
   * Zurück-Pfeil links und kleinem Titel in der Mitte statt Large Title.
   */
  back?: { title: string; onPress: () => void };
};

/** Bildschirm im iOS-Stil: Safe Area, scrollbar, mit Large Title. */
export function Screen({ title, overline, children, background = 'grouped', back }: Props) {
  const theme = useTheme();
  const backgroundColor =
    background === 'grouped' ? theme.colors.systemGroupedBackground : theme.colors.systemBackground;

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor }]} edges={['top', 'left', 'right']}>
      {back ? <NavigationBar title={title} back={back} /> : null}
      <ScrollView style={styles.screen}
        // Unten Platz lassen, damit der Floating Button keine Inhalte verdeckt
        contentContainerStyle={{ paddingBottom: theme.sizes.floatingButton + theme.spacing.xxxl }}>
        {title && !back ? (
          <View style={{ paddingHorizontal: theme.spacing.l, paddingTop: theme.spacing.s }}>
            {overline ? (
              <AppText variant="footnote" color="secondaryLabel" weight="600" style={{ textTransform: 'uppercase' }}>
                {overline}
              </AppText>
            ) : null}
            <AppText variant="largeTitle" accessibilityRole="header">
              {title}
            </AppText>
          </View>
        ) : null}
        {children}
      </ScrollView>
      <StatusBar style={theme.dark ? 'light' : 'dark'} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
});

/** iOS-Navigationsleiste: „‹ Zurück“ links (tint), kleiner Titel in der Mitte. */
function NavigationBar({ title, back }: { title?: string; back: NonNullable<Props['back']> }) {
  const theme = useTheme();
  return (
    <View
      style={{
        height: theme.sizes.navBarHeight,
        justifyContent: 'center',
        borderBottomWidth: theme.sizes.separatorWidth,
        borderBottomColor: theme.colors.separator,
      }}
    >
      {title ? (
        <AppText
          variant="headline"
          numberOfLines={1}
          accessibilityRole="header"
          style={{ textAlign: 'center', marginHorizontal: theme.sizes.minTouchTarget * 2 }}
        >
          {title}
        </AppText>
      ) : null}
      <Pressable
        onPress={back.onPress}
        accessibilityRole="button"
        accessibilityLabel={`Zurück zu ${back.title}`}
        hitSlop={theme.spacing.s}
        style={({ pressed }) => ({
          position: 'absolute',
          left: theme.spacing.s,
          height: theme.sizes.minTouchTarget,
          minWidth: theme.sizes.minTouchTarget,
          flexDirection: 'row',
          alignItems: 'center',
          gap: theme.spacing.xs,
          opacity: pressed ? 0.4 : 1,
        })}
      >
        <AppText variant="title2" color="tint" style={{ marginTop: -3 }}>
          ‹
        </AppText>
        <AppText color="tint" numberOfLines={1}>
          {back.title}
        </AppText>
      </Pressable>
    </View>
  );
}
