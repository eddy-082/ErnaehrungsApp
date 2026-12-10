import { useState } from 'react';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { FloatingButton, TabBar, TabItem } from './src/components/ios';
import { AddSheet } from './src/screens/AddSheet';
import { PlanShoppingSheet } from './src/screens/PlanShoppingSheet';
import { HomeScreen } from './src/screens/HomeScreen';
import { OnboardingScreen } from './src/screens/OnboardingScreen';
import { ProfileEditSheet, ProfileField, ProfileScreen } from './src/screens/ProfileScreen';
import { RecipesScreen } from './src/screens/RecipesScreen';
import { ShoppingListScreen } from './src/screens/ShoppingListScreen';
import { WeekPlanScreen } from './src/screens/WeekPlanScreen';
import { PlanProvider } from './src/state/plan';
import { ProfileProvider, useProfile } from './src/state/profile';
import { ThemeProvider, useTheme } from './src/theme';

type TabKey = 'home' | 'shopping' | 'week' | 'recipes' | 'profile';

// Die vier Hauptbereiche der App, in der Reihenfolge der Tab Bar
const TABS: TabItem<TabKey>[] = [
  { key: 'home', title: 'Heute', symbol: 'house' },
  { key: 'shopping', title: 'Einkauf', symbol: 'cart' },
  { key: 'week', title: 'Wochenplan', symbol: 'calendar' },
  { key: 'recipes', title: 'Rezepte', symbol: 'book' },
  { key: 'profile', title: 'Profil', symbol: 'person' },
];

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <ProfileProvider>
          <PlanProvider>
            <Main />
          </PlanProvider>
        </ProfileProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

function Main() {
  const theme = useTheme();
  const { profile, loaded } = useProfile();
  const [tab, setTab] = useState<TabKey>('home');
  const [addOpen, setAddOpen] = useState(false);
  const [planOpen, setPlanOpen] = useState(false);
  const [edit, setEdit] = useState<{ field: ProfileField; open: boolean }>({ field: 'targets', open: false });
  const editProfile = (field: ProfileField) => setEdit({ field, open: true });

  // Bis das gespeicherte Profil geladen ist, nur den Hintergrund zeigen
  if (!loaded) return <View style={{ flex: 1, backgroundColor: theme.colors.systemGroupedBackground }} />;
  // Beim ersten Start: Einrichtung
  if (!profile.onboarded) return <OnboardingScreen />;

  const screen = {
    home: (
      <HomeScreen
        onPlan={() => setPlanOpen(true)}
        onShopping={() => setTab('shopping')}
        onTargets={() => editProfile('targets')}
      />
    ),
    shopping: <ShoppingListScreen />,
    week: <WeekPlanScreen />,
    recipes: <RecipesScreen />,
    profile: <ProfileScreen onEdit={editProfile} />,
  }[tab];

  return (
    <>
      <View style={{ flex: 1 }}>
        {screen}
        {/* Schwebt über allen Bereichen, direkt über der Tab Bar */}
        <FloatingButton accessibilityLabel="Hinzufügen" onPress={() => setAddOpen(true)} />
      </View>
      <TabBar tabs={TABS} selected={tab} onSelect={setTab} />
      {/* Sheets liegen über allem, auch über der Tab Bar */}
      <AddSheet
        visible={addOpen}
        onClose={() => setAddOpen(false)}
        onPlanShopping={() => {
          setAddOpen(false);
          setPlanOpen(true);
        }}
      />
      <PlanShoppingSheet visible={planOpen} onClose={() => setPlanOpen(false)} onDone={() => setTab('week')} />
      <ProfileEditSheet visible={edit.open} field={edit.field} onClose={() => setEdit({ ...edit, open: false })} />
    </>
  );
}
