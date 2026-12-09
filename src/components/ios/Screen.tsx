import { StatusBar } from 'expo-status-bar';
import { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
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
};

/** Bildschirm im iOS-Stil: Safe Area, scrollbar, mit Large Title. */
export function Screen({ title, overline, children, background = 'grouped' }: Props) {
  const theme = useTheme();
  const backgroundColor =
    background === 'grouped' ? theme.colors.systemGroupedBackground : theme.colors.systemBackground;

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor }]} edges={['top', 'left', 'right']}>
      <ScrollView style={styles.screen}
        // Unten Platz lassen, damit der Floating Button keine Inhalte verdeckt
        contentContainerStyle={{ paddingBottom: theme.sizes.floatingButton + theme.spacing.xxxl }}>
        {title ? (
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
