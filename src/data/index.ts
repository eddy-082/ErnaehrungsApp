// Zugriff auf Zutaten und Rezepte plus kleine Helfer für die Anzeige.
import { INGREDIENTS } from './generated/ingredients';
import { RECIPES } from './generated/recipes';
import type { Diet, Ingredient, Meal, Recipe, RecipeIngredient } from './types';

export { RECIPES, INGREDIENTS };
export {
  EMPTY_PREFERENCES,
  PREFERENCE_OPTIONS,
  PREFERENCE_TITLES,
  preferenceScore,
} from './preferences';
export type { PreferenceGroup, Preferences } from './preferences';
export {
  ACTIVITIES,
  DEFAULT_PROFILE,
  DIETS,
  GOALS,
  INTOLERANCES,
  MARKETS,
  calculateTargets,
  marketsLabel,
  recipeFits,
  targetsOf,
} from './profile';
export type { Activity, Goal, Intolerance, Market, Profile, Sex, Targets } from './profile';
export type { Diet, Ingredient, Meal, Nutrients, Recipe, RecipeIngredient } from './types';

const BY_ID = new Map(INGREDIENTS.map((i) => [i.id, i]));

export function ingredient(id: string): Ingredient {
  const found = BY_ID.get(id);
  if (!found) throw new Error(`Unbekannte Zutat: ${id}`);
  return found;
}

export const MEAL_LABEL: Record<Meal, string> = {
  breakfast: 'Frühstück',
  main: 'Hauptgericht',
  snack: 'Snack',
};

export const DIET_LABEL: Record<Diet, string> = {
  vegan: 'Vegan',
  vegetarian: 'Vegetarisch',
  fish: 'Mit Fisch',
  meat: 'Mit Fleisch',
};

/** z. B. "200 g" oder "2 Stück" */
export function amountLabel(item: RecipeIngredient): string {
  if (item.pieces) return `${item.pieces.toLocaleString('de-DE')} Stück`;
  return `${item.grams} g`;
}

/** Quellenangabe, Pflicht nach CC BY 4.0 */
export const DATA_SOURCE_NOTE =
  'Nährwerte: Max Rubner-Institut, Bundeslebensmittelschlüssel 4.0 (CC BY 4.0). Preise: geschätzte Normalpreise bei Aldi und Lidl.';
