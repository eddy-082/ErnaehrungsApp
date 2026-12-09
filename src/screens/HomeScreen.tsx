import { ListRow, ListSection, Screen } from '../components/ios';
import { MEAL_LABEL } from '../data';
import { dayTotals, usePlan } from '../state/plan';
import { euro, isSameDay } from '../utils/format';

/** Übersicht: Infos zum heutigen Tag. */
export function HomeScreen() {
  const { plan } = usePlan();
  const now = new Date();
  const today = now.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });
  const day = plan?.find((d) => isSameDay(d.date, now));
  const dishes = day?.dishes ?? [];
  const totals = day ? dayTotals(day) : null;

  return (
    <Screen title="Übersicht" overline={today}>
      <ListSection
        header="Mahlzeiten"
        footer={
          dishes.length
            ? undefined
            : 'Du entscheidest selbst, wie oft du am Tag isst. Sobald du deinen Einkauf geplant hast, siehst du hier die Gerichte von heute.'
        }
      >
        {dishes.length ? (
          dishes.map((d) => (
            <ListRow
              key={d.id}
              title={d.recipe.name}
              subtitle={`${MEAL_LABEL[d.recipe.meal]} · ${d.recipe.minutes} Min. · ${d.recipe.perServing.kcal} kcal`}
            />
          ))
        ) : (
          <ListRow title="Noch keine Mahlzeiten geplant" subtitle="Tippe auf + und „Einkauf planen“" />
        )}
      </ListSection>

      <ListSection header="Heute">
        <ListRow title="Kalorien" value={totals?.kcal ? `${totals.kcal} kcal` : '–'} />
        <ListRow title="Eiweiß" value={totals?.kcal ? `${Math.round(totals.protein)} g` : '–'} />
        <ListRow title="Kosten heute" value={totals?.kcal ? euro(totals.cost) : '–'} />
      </ListSection>
    </Screen>
  );
}
