// Datentypen für Zutaten und Rezepte (erzeugt von scripts/build-data.py).

/** Nährwerte: kcal, sonst Gramm. */
export type Nutrients = {
  kcal: number;
  protein: number;
  fat: number;
  carbs: number;
  fiber: number;
  sugar: number;
  salt: number;
};

export type Ingredient = {
  id: string;
  name: string;
  /** Packungsgröße in g bzw. ml */
  package: number;
  /** Richtpreis der Packung in Euro (Aldi/Lidl, geschätzt) */
  price: number;
  /** Gewicht pro Stück in g, falls in Stück gezählt */
  pieceWeight: number | null;
  /** Abteilung im Supermarkt, für die Einkaufsliste */
  aisle: string;
  /** Grundvorrat wie Öl oder Salz */
  pantry: boolean;
  per100g: Nutrients;
};

export type Meal = 'breakfast' | 'main' | 'snack';
export type Diet = 'vegan' | 'vegetarian' | 'fish' | 'meat';

export type RecipeIngredient = { id: string; grams: number; pieces?: number };

export type Recipe = {
  id: string;
  name: string;
  meal: Meal;
  minutes: number;
  servings: number;
  diet: Diet;
  pricePerServing: number;
  perServing: Nutrients;
  ingredients: RecipeIngredient[];
  steps: string[];
};
