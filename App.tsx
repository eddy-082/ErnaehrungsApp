import { useState } from 'react';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { FloatingButton, TabBar, TabItem } from './src/components/ios';
import { AddSheet } from './src/screens/AddSheet';
import { PlanShoppingSheet } from './src/screens/PlanShoppingSheet';
import { HomeScreen } from './src/screens/HomeScreen';
import { ProfileScreen } from './src/screens/ProfileScreen';
import { RecipesScreen } from './src/screens/RecipesScreen';
import { ShoppingListScreen } from './src/screens/ShoppingListScreen';
import { WeekPlanScreen } from './src/screens/WeekPlanScreen';
import { PlanProvider } from './src/state/plan';
import { ThemeProvider } from './src/theme';

type TabKey = 'home' | 'shopping' | 'week' | 'recipes' | 'profile';

// Die vier Hauptbereiche der App, in der Reihenfolge der Tab Bar
const TABS: TabItem<TabKey>[] = [
  { key: 'home', title: 'Übersicht', symbol: 'house' },
  { key: 'shopping', title: 'Einkauf', symbol: 'cart' },
  { key: 'week', title: 'Wochenplan', symbol: 'calendar' },
  { key: 'recipes', title: 'Rezepte', symbol: 'book' },
  { key: 'profile', title: 'Profil', symbol: 'person' },
];

const SCREENS: Record<TabKey, () => React.JSX.Element> = {
  home: HomeScreen,
  shopping: ShoppingListScreen,
  week: WeekPlanScreen,
  recipes: RecipesScreen,
  profile: ProfileScreen,
};

export default function App() {
  const [tab, setTab] = useState<TabKey>('home');
  const [addOpen, setAddOpen] = useState(false);
  const [planOpen, setPlanOpen] = useState(false);
  const ActiveScreen = SCREENS[tab];

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <PlanProvider>
          <View style={{ flex: 1 }}>
            <ActiveScreen />
            {/* Schwebt über allen Bereichen, direkt über der Tab Bar */}
            <FloatingButton accessibilityLabel="Hinzufügen" onPress={() => setAddOpen(true)} />
          </View>
          <TabBar tabs={TABS} selected={tab} onSelect={setTab} />
          {/* Sheet liegt über allem, auch über der Tab Bar */}
          <AddSheet
            visible={addOpen}
            onClose={() => setAddOpen(false)}
            onPlanShopping={() => {
              setAddOpen(false);
              setPlanOpen(true);
            }}
          />
          <PlanShoppingSheet visible={planOpen} onClose={() => setPlanOpen(false)} onDone={() => setTab('week')} />
        </PlanProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
