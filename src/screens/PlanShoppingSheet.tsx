import { useEffect, useState } from 'react';
import { View } from 'react-native';

import {
  AppText,
  Button,
  CalendarPicker,
  ChipGroup,
  ListIcon,
  ListRow,
  ListSection,
  RemoveButton,
  Sheet,
  SwapButton,
  Stepper,
  TextField,
} from '../components/ios';
import {
  EMPTY_PREFERENCES,
  PREFERENCE_OPTIONS,
  PREFERENCE_TITLES,
  PreferenceGroup,
  Preferences,
  Recipe,
  recipeFits,
  targetsOf,
} from '../data';
import { PlannedDay, dayTotals, replaceDish, shoppingCost, suggestDishes, totalCost, usePlan } from '../state/plan';
import { useProfile } from '../state/profile';
import { useTheme } from '../theme';
import { addDays, dayLabel, euro, parseAmount, portionsLabel } from '../utils/format';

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
  const [dishesPerDay, setDishesPerDay] = useState(3);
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

  const targets = targetsOf(profile);
  const settings = {
    dates,
    budget,
    dishesPerDay,
    preferences,
    targets,
    allowed: (r: Recipe) => recipeFits(r, profile),
  };

  const suggest = () => {
    setSuggestions(suggestDishes(settings));
    setStep('suggestions');
  };

  /** Keine Lust auf ein Gericht: durch ein anderes derselben Art ersetzen */
  const swap = (dayIndex: number, id: string) => setSuggestions((prev) => replaceDish(prev, dayIndex, id, settings));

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
  const avg = (key: 'kcal' | 'protein') =>
    Math.round(suggestions.reduce((n, d) => n + dayTotals(d)[key], 0) / Math.max(suggestions.length, 1));
  const de = (n: number) => Math.round(n).toLocaleString('de-DE');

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
          (shopping > budget ? 'Für deine Tagesziele reicht das Budget nicht ganz. ' : '') +
          `Ganze Packungen zu Richtpreisen. Davon verbrauchst du ca. ${euro(cost)}, der Rest bleibt als Vorrat. ` +
          'Ø = Durchschnitt pro Tag. Die Portionen sind so gewählt, dass jeder Tag deine Tagesziele trifft. Mit ↻ tauschst du ein Gericht aus.'
        }
      >
        <ListRow
          title="Kalorien"
          leading={<ListIcon emoji="🔥" color={theme.colors.systemRed} />}
          value={`Ø ${de(avg('kcal'))} / ${de(targets.kcal)} kcal`}
        />
        <ListRow
          title="Eiweiß"
          leading={<ListIcon emoji="🥩" color={theme.colors.systemPink} />}
          value={`Ø ${de(avg('protein'))} / ${de(targets.protein)} g`}
        />
        <ListRow
          title="Einkauf ca."
          leading={<ListIcon emoji="🛒" color={theme.colors.systemGreen} />}
          value={`${euro(shopping)} / ${euro(budget)}`}
        />
        <ListRow
          title="Gerichte"
          leading={<ListIcon emoji="🍽️" color={theme.colors.systemOrange} />}
          value={String(count)}
        />
      </ListSection>

      {suggestions.map((day, dayIndex) => {
        const t = dayTotals(day);
        return (
          <ListSection
            key={day.date.toDateString()}
            header={dayLabel(day.date)}
            footer={
              day.dishes.length ? `🔥 ${de(t.kcal)} kcal · 🥩 ${de(t.protein)} g Eiweiß · ${euro(t.cost)}` : undefined
            }
          >
            {day.dishes.length === 0 ? (
              <ListRow title="Keine Gerichte" subtitle="Alle entfernt" />
            ) : (
              day.dishes.map((dish) => (
                <ListRow
                  key={dish.id}
                  title={dish.recipe.name}
                  subtitle={`${portionsLabel(dish.portions)} · ${de(dish.recipe.perServing.kcal * dish.portions)} kcal · ${dish.recipe.minutes} Min.`}
                  trailing={
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                      <SwapButton
                        onPress={() => swap(dayIndex, dish.id)}
                        accessibilityLabel={`${dish.recipe.name} ersetzen`}
                      />
                      <RemoveButton
                        onPress={() => remove(dayIndex, dish.id)}
                        accessibilityLabel={`${dish.recipe.name} entfernen`}
                      />
                    </View>
                  }
                />
              ))
            )}
          </ListSection>
        );
      })}
    </Sheet>
  );
}
