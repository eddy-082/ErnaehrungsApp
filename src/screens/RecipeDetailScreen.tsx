import { ListRow, ListSection, Screen } from '../components/ios';
import { DATA_SOURCE_NOTE, DIET_LABEL, MEAL_LABEL, Recipe, amountLabel, ingredient } from '../data';
import { euro } from '../utils/format';

type Props = { recipe: Recipe; back: { title: string; onPress: () => void } };

/** Rezept-Detail (Unterseite mit Zurück-Pfeil): Nährwerte, Zutaten, Zubereitung. */
export function RecipeDetailScreen({ recipe, back }: Props) {
  const n = recipe.perServing;
  const g = (v: number) => `${v.toLocaleString('de-DE', { maximumFractionDigits: 1 })} g`;

  return (
    <Screen title={recipe.name} back={back}>
      <ListSection>
        <ListRow title="Mahlzeit" value={MEAL_LABEL[recipe.meal]} />
        <ListRow title="Ernährung" value={DIET_LABEL[recipe.diet]} />
        <ListRow title="Zubereitung" value={`${recipe.minutes} Min.`} />
        <ListRow title="Preis pro Portion" value={`ca. ${euro(recipe.pricePerServing)}`} />
      </ListSection>

      <ListSection header="Nährwerte pro Portion">
        <ListRow title="Kalorien" value={`${n.kcal} kcal`} />
        <ListRow title="Eiweiß" value={g(n.protein)} />
        <ListRow title="Kohlenhydrate" value={g(n.carbs)} />
        <ListRow title="davon Zucker" value={g(n.sugar)} />
        <ListRow title="Fett" value={g(n.fat)} />
        <ListRow title="Ballaststoffe" value={g(n.fiber)} />
        <ListRow title="Salz" value={g(n.salt)} />
      </ListSection>

      <ListSection header={`Zutaten für ${recipe.servings} Portionen`}>
        {recipe.ingredients.map((item) => (
          <ListRow key={item.id} title={ingredient(item.id).name} value={amountLabel(item)} />
        ))}
      </ListSection>

      <ListSection header="Zubereitung" footer={DATA_SOURCE_NOTE}>
        {recipe.steps.map((step, i) => (
          <ListRow key={i} title={`${i + 1}. ${step}`} />
        ))}
      </ListSection>
    </Screen>
  );
}
