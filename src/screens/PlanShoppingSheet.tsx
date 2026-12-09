import { useState } from 'react';
import { View } from 'react-native';

import { AppText, Button, ListRow, ListSection, RemoveButton, Sheet, Stepper, TextField } from '../components/ios';
import { PlannedDay, dayTotals, shoppingCost, suggestDishes, totalCost, usePlan } from '../state/plan';
import { recipeSubtitle } from './RecipesScreen';
import { useTheme } from '../theme';
import { addDays, dayLabel, euro, parseAmount } from '../utils/format';

type Props = {
  visible: boolean;
  onClose: () => void;
  /** Nach „Plan übernehmen“, z. B. um zum Wochenplan zu wechseln */
  onDone: () => void;
};

/**
 * „Einkauf planen“ in zwei Schritten:
 * 1. Tage, Budget und Gerichte pro Tag angeben
 * 2. Vorgeschlagene Gerichte prüfen, unpassende entfernen, Plan übernehmen
 */
export function PlanShoppingSheet({ visible, onClose, onDone }: Props) {
  const theme = useTheme();
  const { setPlan } = usePlan();
  const [step, setStep] = useState<'settings' | 'suggestions'>('settings');
  const [days, setDays] = useState(7);
  const [budgetText, setBudgetText] = useState('');
  const [dishesPerDay, setDishesPerDay] = useState(2);
  const [suggestions, setSuggestions] = useState<PlannedDay[]>([]);

  const budget = parseAmount(budgetText);
  const totalDishes = days * dishesPerDay;
  const lastDay = addDays(new Date(), days - 1);

  const close = () => {
    onClose();
    setStep('settings');
  };

  const suggest = () => {
    setSuggestions(suggestDishes({ days, budget, dishesPerDay }));
    setStep('suggestions');
  };

  const remove = (dayIndex: number, id: string) =>
    setSuggestions((prev) =>
      prev.map((d, i) => (i === dayIndex ? { ...d, dishes: d.dishes.filter((x) => x.id !== id) } : d)),
    );

  const finish = () => {
    setPlan(suggestions);
    close();
    onDone();
  };

  if (step === 'settings') {
    return (
      <Sheet
        visible={visible}
        onClose={close}
        title="Einkauf planen"
        size="large"
        footer={<Button title="Gerichte vorschlagen" onPress={suggest} disabled={budget <= 0} />}
      >
        <ListSection
          header="Zeitraum"
          footer={days === 1 ? 'Nur für heute.' : `Von heute bis ${dayLabel(lastDay)}`}
        >
          <ListRow
            title="Tage"
            trailing={
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.m }}>
                <AppText color="secondaryLabel">{days}</AppText>
                <Stepper value={days} onChange={setDays} min={1} max={14} accessibilityLabel="Tage" />
              </View>
            }
          />
        </ListSection>

        <ListSection
          header="Budget"
          footer={budget > 0 ? `Etwa ${euro(budget / totalDishes)} pro Gericht.` : 'Wie viel willst du höchstens ausgeben?'}
        >
          <ListRow
            title="Budget"
            trailing={
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.xs }}>
                <TextField
                  alignRight
                  value={budgetText}
                  onChangeText={setBudgetText}
                  placeholder="0"
                  keyboardType="decimal-pad"
                  accessibilityLabel="Budget in Euro"
                />
                <AppText color="secondaryLabel">€</AppText>
              </View>
            }
          />
        </ListSection>

        <ListSection
          header="Gerichte"
          footer={`Insgesamt ${totalDishes} Gerichte. Bei 2 Gerichten: Frühstück und Hauptgericht, ab 4 auch Snacks.`}
        >
          <ListRow
            title="Pro Tag"
            trailing={
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.m }}>
                <AppText color="secondaryLabel">{dishesPerDay}</AppText>
                <Stepper
                  value={dishesPerDay}
                  onChange={setDishesPerDay}
                  min={1}
                  max={6}
                  accessibilityLabel="Gerichte pro Tag"
                />
              </View>
            }
          />
        </ListSection>
      </Sheet>
    );
  }

  const cost = totalCost(suggestions);
  const shopping = shoppingCost(suggestions);
  const count = suggestions.reduce((n, d) => n + d.dishes.length, 0);
  const avgKcal = Math.round(
    suggestions.reduce((n, d) => n + dayTotals(d).kcal, 0) / Math.max(suggestions.length, 1),
  );

  return (
    <Sheet
      visible={visible}
      onClose={close}
      title="Vorschläge"
      size="large"
      leftAction={{ title: 'Zurück', onPress: () => setStep('settings') }}
      footer={<Button title="Plan übernehmen" onPress={finish} disabled={count === 0} />}
    >
      <ListSection
        footer={
          (shopping > budget ? 'Günstiger geht es mit diesen Rezepten nicht. ' : '') +
          `Ganze Packungen zu Normalpreisen von Aldi und Lidl. Davon verbrauchst du ca. ${euro(cost)}, der Rest bleibt als Vorrat.`
        }
      >
        <ListRow title="Gerichte" value={String(count)} />
        <ListRow title="Einkauf ca." value={euro(shopping)} />
        <ListRow title="Budget" value={euro(budget)} />
        <ListRow title="Kalorien pro Tag (Ø)" value={`${avgKcal} kcal`} />
      </ListSection>

      {suggestions.map((day, dayIndex) => (
        <ListSection
          key={day.date.toDateString()}
          header={dayLabel(day.date)}
          footer={day.dishes.length ? `${dayTotals(day).kcal} kcal · ${Math.round(dayTotals(day).protein)} g Eiweiß` : undefined}
        >
          {day.dishes.length === 0 ? (
            <ListRow title="Keine Gerichte" subtitle="Alle entfernt" />
          ) : (
            day.dishes.map((dish) => (
              <ListRow
                key={dish.id}
                title={dish.recipe.name}
                subtitle={recipeSubtitle(dish.recipe)}
                trailing={
                  <RemoveButton
                    onPress={() => remove(dayIndex, dish.id)}
                    accessibilityLabel={`${dish.recipe.name} entfernen`}
                  />
                }
              />
            ))
          )}
        </ListSection>
      ))}
    </Sheet>
  );
}
