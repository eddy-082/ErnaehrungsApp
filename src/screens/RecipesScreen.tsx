import { useState } from 'react';

import { ListIcon, ListRow, ListSection, Screen } from '../components/ios';
import { DATA_SOURCE_NOTE, RECIPES, Recipe } from '../data';
import { ColorTokens, useTheme } from '../theme';
import { euro } from '../utils/format';
import { RecipeDetailScreen } from './RecipeDetailScreen';

type Category = {
  key: string;
  title: string;
  symbol: string;
  color: keyof ColorTokens;
  filter: (r: Recipe) => boolean;
};

const CATEGORIES: Category[] = [
  { key: 'all', title: 'Alle Rezepte', symbol: '☰', color: 'systemOrange', filter: () => true },
  { key: 'breakfast', title: 'Frühstück', symbol: '☀︎', color: 'systemYellow', filter: (r) => r.meal === 'breakfast' },
  { key: 'main', title: 'Hauptgerichte', symbol: '◉', color: 'systemRed', filter: (r) => r.meal === 'main' },
  { key: 'snack', title: 'Snacks', symbol: '✦', color: 'systemPurple', filter: (r) => r.meal === 'snack' },
];

const FILTERS: Category[] = [
  { key: 'vegan', title: 'Vegan', symbol: '✿', color: 'systemGreen', filter: (r) => r.diet === 'vegan' },
  {
    key: 'vegetarian',
    title: 'Vegetarisch',
    symbol: '❦',
    color: 'systemTeal',
    filter: (r) => r.diet === 'vegan' || r.diet === 'vegetarian',
  },
  { key: 'quick', title: 'Schnell (bis 15 Min.)', symbol: '⏱︎', color: 'systemBlue', filter: (r) => r.minutes <= 15 },
  { key: 'cheap', title: 'Günstig (bis 1 €)', symbol: '€', color: 'systemIndigo', filter: (r) => r.pricePerServing <= 1 },
  {
    key: 'protein',
    title: 'Viel Eiweiß (ab 30 g)',
    symbol: '▲',
    color: 'systemPink',
    filter: (r) => r.perServing.protein >= 30,
  },
];

/** Zweite Zeile einer Rezeptzeile: Preis, Zeit, Kalorien. */
export function recipeSubtitle(r: Recipe): string {
  return `ca. ${euro(r.pricePerServing)} · ${r.minutes} Min. · ${r.perServing.kcal} kcal`;
}

/** Rezepte: Kategorien → Liste → Rezept (Push-Navigation). */
export function RecipesScreen() {
  const { colors } = useTheme();
  const [category, setCategory] = useState<Category | null>(null);
  const [recipe, setRecipe] = useState<Recipe | null>(null);

  if (recipe) {
    return (
      <RecipeDetailScreen
        recipe={recipe}
        back={{ title: category?.title ?? 'Rezepte', onPress: () => setRecipe(null) }}
      />
    );
  }

  if (category) {
    const list = RECIPES.filter(category.filter).sort((a, b) => a.name.localeCompare(b.name, 'de'));
    return (
      <Screen title={category.title} back={{ title: 'Rezepte', onPress: () => setCategory(null) }}>
        <ListSection footer={`${list.length} Rezepte. Preis und Nährwerte pro Portion.`}>
          {list.map((r) => (
            <ListRow key={r.id} title={r.name} subtitle={recipeSubtitle(r)} onPress={() => setRecipe(r)} />
          ))}
        </ListSection>
      </Screen>
    );
  }

  const row = (c: Category) => (
    <ListRow
      key={c.key}
      title={c.title}
      value={String(RECIPES.filter(c.filter).length)}
      leading={<ListIcon symbol={c.symbol} color={colors[c.color]} />}
      onPress={() => setCategory(c)}
    />
  );

  return (
    <Screen title="Rezepte">
      <ListSection>{CATEGORIES.map(row)}</ListSection>
      <ListSection header="Filter" footer={DATA_SOURCE_NOTE}>
        {FILTERS.map(row)}
      </ListSection>
    </Screen>
  );
}
