import { SafeAreaProvider } from 'react-native-safe-area-context';

import { Screen } from './src/components/ios';

export default function App() {
  return (
    <SafeAreaProvider>
      <Screen title="Ernährungsplaner" />
    </SafeAreaProvider>
  );
}
