import { useState } from 'react';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { TabBar, TabItem } from './src/components/ios';
import { HomeScreen } from './src/screens/HomeScreen';
import { RecipesScreen } from './src/screens/RecipesScreen';
import { ShoppingListScreen } from './src/screens/ShoppingListScreen';
import { WeekPlanScreen } from './src/screens/WeekPlanScreen';

type TabKey = 'home' | 'shopping' | 'week' | 'recipes';

// Die vier Hauptbereiche der App, in der Reihenfolge der Tab Bar
const TABS: TabItem<TabKey>[] = [
  { key: 'home', title: 'Übersicht', symbol: 'house' },
  { key: 'shopping', title: 'Einkauf', symbol: 'cart' },
  { key: 'week', title: 'Wochenplan', symbol: 'calendar' },
  { key: 'recipes', title: 'Rezepte', symbol: 'book' },
];

const SCREENS: Record<TabKey, () => React.JSX.Element> = {
  home: HomeScreen,
  shopping: ShoppingListScreen,
  week: WeekPlanScreen,
  recipes: RecipesScreen,
};

export default function App() {
  const [tab, setTab] = useState<TabKey>('home');
  const ActiveScreen = SCREENS[tab];

  return (
    <SafeAreaProvider>
      <View style={{ flex: 1 }}>
        <ActiveScreen />
      </View>
      <TabBar tabs={TABS} selected={tab} onSelect={setTab} />
    </SafeAreaProvider>
  );
}
