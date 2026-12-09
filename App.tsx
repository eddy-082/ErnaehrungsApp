import { StatusBar } from 'expo-status-bar';
import { Platform, ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

// iOS-Systemfarben (Light Mode)
const colors = {
  background: '#F2F2F7', // systemGroupedBackground
  label: '#000000',
};

// Auf iOS ist die Systemschrift automatisch SF Pro.
// Im Browser nutzen wir den Apple-Systemschrift-Stack.
const systemFont = Platform.select({
  web: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", Helvetica, Arial, sans-serif',
  default: undefined,
});

export default function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.largeTitle} accessibilityRole="header">
            Ernährungsplaner
          </Text>
        </ScrollView>
        <StatusBar style="dark" />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  // Entspricht dem iOS "Large Title" (34 pt, Bold)
  largeTitle: {
    fontFamily: systemFont,
    fontSize: 34,
    lineHeight: 41,
    fontWeight: '700',
    letterSpacing: 0.37,
    color: colors.label,
  },
});
