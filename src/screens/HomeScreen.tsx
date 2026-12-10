import { View } from 'react-native';

import { AppText, ListIcon, ListRow, ListSection, ProgressBar, ProgressRing, Screen } from '../components/ios';
import { MEAL_LABEL, Meal, Targets, targetsOf } from '../data';
import { dayTotals, shoppingCost, usePlan } from '../state/plan';
import { useProfile } from '../state/profile';
import { useTheme } from '../theme';
import { euro, isSameDay, portionsLabel } from '../utils/format';
import { MACRO_EMOJI, targetColor } from './profile/ProfileFields';

const MEAL_EMOJI: Record<Meal, string> = { breakfast: '🥣', main: '🍽️', snack: '🍎' };

type Props = {
  /** Öffnet „Einkauf planen“ */
  onPlan: () => void;
  /** Wechselt zum Einkauf */
  onShopping: () => void;
  /** Öffnet die Tagesziele im Profil */
  onTargets: () => void;
};

function greeting(name: string): string {
  const h = new Date().getHours();
  const hello = h < 11 ? 'Guten Morgen' : h < 18 ? 'Hallo' : 'Guten Abend';
  return name ? `${hello}, ${name}` : hello;
}

/** Heute: Mahlzeiten des Tages, Tagesziele als Ringe, Wochenbudget und der nächste Schritt. */
export function HomeScreen({ onPlan, onShopping, onTargets }: Props) {
  const theme = useTheme();
  const { colors } = theme;
  const { plan } = usePlan();
  const { profile } = useProfile();
  const now = new Date();
  const today = now.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });
  const day = plan?.find((d) => isSameDay(d.date, now));
  const dishes = day?.dishes ?? [];
  const totals = day ? dayTotals(day) : { kcal: 0, protein: 0, carbs: 0, fat: 0, cost: 0 };
  const targets = targetsOf(profile);
  const weekCost = plan ? shoppingCost(plan) : 0;

  const rings: { key: keyof Targets; label: string; unit: string }[] = [
    { key: 'kcal', label: 'Kalorien', unit: '' },
    { key: 'protein', label: 'Eiweiß', unit: 'g' },
    { key: 'carbs', label: 'Kohlenh.', unit: 'g' },
    { key: 'fat', label: 'Fett', unit: 'g' },
  ];

  return (
    <Screen title="Heute" overline={today}>
      <View style={{ paddingHorizontal: theme.spacing.l, paddingTop: theme.spacing.xs }}>
        <AppText color="secondaryLabel">{greeting(profile.name)} 👋</AppText>
      </View>

      <ListSection
        header="Tagesziele"
        footer={
          dishes.length
            ? 'Geplant für heute, verglichen mit deinem Ziel.'
            : 'Sobald du geplant hast, füllen sich die Ringe.'
        }
      >
        <View style={{ flexDirection: 'row', justifyContent: 'space-around', paddingVertical: theme.spacing.l }}>
          {rings.map((r) => (
            <View key={r.key} style={{ alignItems: 'center', gap: theme.spacing.xs }}>
              <ProgressRing progress={totals[r.key] / targets[r.key]} color={targetColor(r.key, colors)}>
                <AppText variant="title3">{MACRO_EMOJI[r.key]}</AppText>
              </ProgressRing>
              <AppText variant="subheadline" weight="600">
                {Math.round(totals[r.key]).toLocaleString('de-DE')}
                <AppText variant="subheadline" color="secondaryLabel">
                  {` / ${targets[r.key].toLocaleString('de-DE')}${r.unit ? ` ${r.unit}` : ''}`}
                </AppText>
              </AppText>
              <AppText variant="caption1" color="secondaryLabel">
                {r.key === 'kcal' ? 'kcal' : r.label}
              </AppText>
            </View>
          ))}
        </View>
        <ListRow
          title="Ziele anpassen"
          leading={<ListIcon emoji="🎯" color={colors.systemOrange} />}
          onPress={onTargets}
        />
      </ListSection>

      <ListSection header="Nächster Schritt">
        {plan ? (
          <ListRow
            title="Einkauf erledigen"
            subtitle="Deine Liste ist fertig sortiert"
            leading={<ListIcon emoji="🛒" color={colors.systemGreen} />}
            onPress={onShopping}
          />
        ) : (
          <ListRow
            title="Woche planen"
            subtitle="Gerichte passend zu Ziel und Budget"
            leading={<ListIcon emoji="🗓️" color={colors.systemBlue} />}
            onPress={onPlan}
          />
        )}
      </ListSection>

      <ListSection
        header="Mahlzeiten"
        footer={dishes.length ? `Heute ca. ${euro(totals.cost)}` : 'Du entscheidest selbst, wie oft du am Tag isst.'}
      >
        {dishes.length ? (
          dishes.map((d) => (
            <ListRow
              key={d.id}
              title={d.recipe.name}
              subtitle={`${MEAL_LABEL[d.recipe.meal]} · ${portionsLabel(d.portions)} · ${Math.round(d.recipe.perServing.kcal * d.portions)} kcal`}
              leading={<ListIcon emoji={MEAL_EMOJI[d.recipe.meal]} color={colors.systemOrange} />}
            />
          ))
        ) : (
          <ListRow
            title="Noch nichts geplant"
            subtitle="Tippe auf + und „Einkauf planen“"
            leading={<ListIcon emoji="🍽️" color={colors.systemGray} />}
          />
        )}
      </ListSection>

      <ListSection
        header="Budget der Woche"
        footer={
          plan
            ? `Einkauf ca. ${euro(weekCost)} von ${euro(profile.budget)}.`
            : `Dein Budget: ${euro(profile.budget)} pro Woche.`
        }
      >
        <View style={{ padding: theme.spacing.l, gap: theme.spacing.s }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <AppText variant="headline">💶 {euro(Math.max(profile.budget - weekCost, 0))} übrig</AppText>
            <AppText variant="footnote" color="secondaryLabel">
              {Math.round((weekCost / Math.max(profile.budget, 1)) * 100)} % verplant
            </AppText>
          </View>
          <ProgressBar
            progress={weekCost / Math.max(profile.budget, 1)}
            color={weekCost > profile.budget ? colors.systemRed : colors.systemGreen}
          />
        </View>
      </ListSection>
    </Screen>
  );
}
