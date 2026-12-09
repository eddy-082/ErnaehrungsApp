import { ListRow, ListSection, Screen } from '../components/ios';
import { totalCost, usePlan } from '../state/plan';
import { addDays, dayLabel, euro } from '../utils/format';

/** Wochenplan: gespeicherte Gerichte pro Tag. */
export function WeekPlanScreen() {
  const { plan } = usePlan();

  if (!plan) {
    const today = new Date();
    return (
      <Screen title="Wochenplan">
        <ListSection header="Nächste Tage" footer="Tippe auf + und „Einkauf planen“, um Gerichte für deine Woche zu bekommen.">
          {Array.from({ length: 7 }, (_, i) => addDays(today, i)).map((d) => (
            <ListRow key={d.toDateString()} title={dayLabel(d)} value="Nicht geplant" />
          ))}
        </ListSection>
      </Screen>
    );
  }

  return (
    <Screen title="Wochenplan">
      <ListSection>
        <ListRow title="Geschätzte Kosten" value={euro(totalCost(plan))} />
      </ListSection>
      {plan.map((day) => (
        <ListSection key={day.date.toDateString()} header={dayLabel(day.date)}>
          {day.dishes.length === 0 ? (
            <ListRow title="Keine Gerichte" />
          ) : (
            day.dishes.map((dish) => <ListRow key={dish.id} title={dish.name} value={euro(dish.price)} />)
          )}
        </ListSection>
      ))}
    </Screen>
  );
}
