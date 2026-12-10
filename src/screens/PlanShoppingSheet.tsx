import { useEffect, useState } from 'react';
import { View } from 'react-native';

import {
  AppText,
  Button,
  CalendarPicker,
  ChipGroup,
  ListRow,
  ListSection,
  RemoveButton,
  Sheet,
  Stepper,
  TextField,
} from '../components/ios';
import { EMPTY_PREFERENCES, PREFERENCE_OPTIONS, PREFERENCE_TITLES, PreferenceGroup, Preferences, recipeFits } from '../data';
import { PlannedDay, dayTotals, shoppingCost, suggestDishes, totalCost, usePlan } from '../state/plan';
import { useProfile } from '../state/profile';
import { recipeSubtitle } from './RecipesScreen';
import { useTheme } from '../theme';
import { addDays, dayLabel, euro, parseAmount } from '../utils/format';

type Props = {
  visible: boolean;
  onClose: () => void;
  /** Nach „Plan übernehmen“, z. B. um zum Wochenplan zu wechseln */
  onDone: () => void;
};

/** Die nächsten 7 Tage ab heute */
function nextWeek(): Date[] {
  const today = new Date();
  return Array.from({ length: 7 }, (_, i) => {
    const d = addDays(today, i);
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  });
}

/** z. B. „Mi., 9. Dez.“ */
const shortDay = (d: Date) => d.toLocaleDateString('de-DE', { weekday: 'short', day: 'numeric', month: 'short' });

/**
 * „Einkauf planen“ in drei Schritten:
 * 1. Tage im Kalender wählen, Budget und Gerichte pro Tag angeben
 * 2. Vorlieben: bevorzugte Beilagen, Eiweißquellen und Gemüse (optional)
 * 3. Vorgeschlagene Gerichte prüfen, unpassende entfernen, Plan übernehmen
 */
export function PlanShoppingSheet({ visible, onClose, onDone }: Props) {
  const theme = useTheme();
  const { setPlan } = usePlan();
  const [step, setStep] = useState<'settings' | 'preferences' | 'suggestions'>('settings');
  const [dates, setDates] = useState<Date[]>(nextWeek);
  const [budgetText, setBudgetText] = useState('');
  const [dishesPerDay, setDishesPerDay] = useState(2);
  const [preferences, setPreferences] = useState<Preferences>(EMPTY_PREFERENCES);
  const [suggestions, setSuggestions] = useState<PlannedDay[]>([]);
  const { profile } = useProfile();

  // Beim Öffnen Budget und Vorlieben aus dem Profil vorschlagen (Wochenbudget anteilig für die Tage)
  useEffect(() => {
    if (!visible) return;
    setBudgetText(String(Math.round((profile.budget * dates.length) / 7)));
    setPreferences(profile.preferences);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  const budget = parseAmount(budgetText);
  const days = dates.length;
  const totalDishes = days * dishesPerDay;
  const chosenCount = Object.values(preferences).reduce((n, list) => n + list.length, 0);

  const close = () => {
    onClose();
    setStep('settings');
  };

  const suggest = () => {
    setSuggestions(
      suggestDishes({ dates, budget, dishesPerDay, preferences, allowed: (r) => recipeFits(r, profile) }),
    );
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
        footer={<Button title="Weiter" onPress={() => setStep('preferences')} disabled={budget <= 0 || days === 0} />}
      >
        <ListSection
          header="Tage"
          footer={
            days === 0
              ? 'Tippe auf die Tage, für die du einkaufen willst.'
              : days === 1
                ? `1 Tag: ${shortDay(dates[0])}`
                : `${days} Tage: ${shortDay(dates[0])} bis ${shortDay(dates[days - 1])}`
          }
        >
          <CalendarPicker selected={dates} onChange={setDates} />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Button variant="plain" title="Nächste 7 Tage" onPress={() => setDates(nextWeek())} />
            <Button variant="plain" title="Alle abwählen" onPress={() => setDates([])} disabled={days === 0} />
          </View>
        </ListSection>

        <ListSection
          header="Budget"
          footer={
            budget > 0 && totalDishes > 0
              ? `Etwa ${euro(budget / totalDishes)} pro Gericht.`
              : 'Wie viel willst du höchstens ausgeben?'
          }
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

  if (step === 'preferences') {
    const groups = Object.keys(PREFERENCE_OPTIONS) as PreferenceGroup[];
    return (
      <Sheet
        visible={visible}
        onClose={close}
        title="Vorlieben"
        size="large"
        leftAction={{ title: 'Zurück', onPress: () => setStep('settings') }}
        rightAction={
          chosenCount ? { title: 'Zurücksetzen', onPress: () => setPreferences(EMPTY_PREFERENCES) } : undefined
        }
        footer={<Button title="Gerichte vorschlagen" onPress={suggest} />}
      >
        {groups.map((group, i) => (
          <ListSection
            key={group}
            header={PREFERENCE_TITLES[group]}
            footer={
              i === groups.length - 1
                ? 'Wähle, worauf du in diesen Tagen Lust hast. Nichts gewählt heißt: alles ist recht. Beilagen und Eiweiß gelten für die Hauptgerichte.'
                : undefined
            }
          >
            <ChipGroup
              options={Object.keys(PREFERENCE_OPTIONS[group])}
              selected={preferences[group]}
              onChange={(list) => setPreferences({ ...preferences, [group]: list })}
            />
          </ListSection>
        ))}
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
      leftAction={{ title: 'Zurück', onPress: () => setStep('preferences') }}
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
