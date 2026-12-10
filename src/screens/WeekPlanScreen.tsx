import { useState } from 'react';

import { ListRow, ListSection, Screen } from '../components/ios';
import { MEAL_LABEL, Recipe } from '../data';
import { dayTotals, shoppingCost, totalCost, usePlan } from '../state/plan';
import { addDays, dayLabel, euro, portionsLabel } from '../utils/format';
import { RecipeDetailScreen } from './RecipeDetailScreen';

/** Wochenplan: gespeicherte Gerichte pro Tag, antippen öffnet das Rezept. */
export function WeekPlanScreen() {
  const { plan } = usePlan();
  const [recipe, setRecipe] = useState<Recipe | null>(null);

  if (recipe) {
    return <RecipeDetailScreen recipe={recipe} back={{ title: 'Wochenplan', onPress: () => setRecipe(null) }} />;
  }

  if (!plan) {
    const today = new Date();
    return (
      <Screen title="Wochenplan">
        <ListSection
          header="Nächste Tage"
          footer="Tippe auf + und „Einkauf planen“, um Gerichte für deine Woche zu bekommen."
        >
          {Array.from({ length: 7 }, (_, i) => addDays(today, i)).map((d) => (
            <ListRow key={d.toDateString()} title={dayLabel(d)} value="Nicht geplant" />
          ))}
        </ListSection>
      </Screen>
    );
  }

  return (
    <Screen title="Wochenplan">
      <ListSection footer="Einkauf in ganzen Packungen zu Richtpreisen. Verbraucht wird der Wert der Portionen.">
        <ListRow title="Einkauf ca." value={euro(shoppingCost(plan))} />
        <ListRow title="Wert der Portionen" value={euro(totalCost(plan))} />
      </ListSection>
      {plan.map((day) => {
        const t = dayTotals(day);
        return (
          <ListSection
            key={day.date.toDateString()}
            header={dayLabel(day.date)}
            footer={
              day.dishes.length ? `${t.kcal} kcal · ${Math.round(t.protein)} g Eiweiß · ${euro(t.cost)}` : undefined
            }
          >
            {day.dishes.length === 0 ? (
              <ListRow title="Keine Gerichte" />
            ) : (
              day.dishes.map((dish) => (
                <ListRow
                  key={dish.id}
                  title={dish.recipe.name}
                  subtitle={`${MEAL_LABEL[dish.recipe.meal]} · ${portionsLabel(dish.portions)} · ${Math.round(dish.recipe.perServing.kcal * dish.portions)} kcal`}
                  value={euro(dish.recipe.pricePerServing * dish.portions)}
                  onPress={() => setRecipe(dish.recipe)}
                />
              ))
            )}
          </ListSection>
        );
      })}
    </Screen>
  );
}
