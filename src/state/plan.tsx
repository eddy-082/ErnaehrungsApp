// Gespeicherter Essensplan: welche Rezepte an welchem Tag (je 1 Portion für 1 Person).
// Vorerst nur im Speicher der App (geht beim Neustart verloren).
import { ReactNode, createContext, useContext, useState } from 'react';

import { Meal, Preferences, RECIPES, Recipe, ingredient, preferenceScore } from '../data';

export type PlannedDish = { id: string; recipe: Recipe };
export type PlannedDay = { date: Date; dishes: PlannedDish[] };

export type PlanSettings = {
  /** Gewählte Tage, sortiert */
  dates: Date[];
  budget: number;
  dishesPerDay: number;
  preferences: Preferences;
  /** Nur Rezepte, die hier true liefern (Ernährungsform, Unverträglichkeiten) */
  allowed?: (recipe: Recipe) => boolean;
};

type PlanState = { plan: PlannedDay[] | null; setPlan: (plan: PlannedDay[]) => void };

const PlanContext = createContext<PlanState>({ plan: null, setPlan: () => {} });

export function PlanProvider({ children }: { children: ReactNode }) {
  const [plan, setPlan] = useState<PlannedDay[] | null>(null);
  return <PlanContext.Provider value={{ plan, setPlan }}>{children}</PlanContext.Provider>;
}

export function usePlan(): PlanState {
  return useContext(PlanContext);
}

/** Welche Mahlzeiten ein Tag bei 1–6 Gerichten bekommt. */
const DAY_SLOTS: Record<number, Meal[]> = {
  1: ['main'],
  2: ['breakfast', 'main'],
  3: ['breakfast', 'main', 'main'],
  4: ['breakfast', 'main', 'snack', 'main'],
  5: ['breakfast', 'snack', 'main', 'snack', 'main'],
  6: ['breakfast', 'snack', 'main', 'snack', 'main', 'snack'],
};

function shuffle<T>(items: T[]): T[] {
  return [...items].sort(() => Math.random() - 0.5);
}

/** Packungen, die man für eine Menge kaufen muss (5 % Toleranz gegen Rundungsreste). */
function packagesFor(grams: number, packageSize: number): number {
  return grams <= 0 ? 0 : Math.max(1, Math.ceil(grams / packageSize - 0.05));
}

/** Was ein Rezept (1 Portion) beim Einkauf zusätzlich kostet, wenn Reste aus `stock` genutzt werden. */
function extraCost(recipe: Recipe, stock: Map<string, number>): number {
  let cost = 0;
  for (const item of recipe.ingredients) {
    const ing = ingredient(item.id);
    if (ing.pantry) continue;
    const missing = item.grams / recipe.servings - (stock.get(item.id) ?? 0);
    cost += packagesFor(missing, ing.package) * ing.price;
  }
  return cost;
}

/** Kauft fehlende Packungen ein und zieht den Verbrauch vom Vorrat ab. */
function useStock(recipe: Recipe, stock: Map<string, number>): void {
  for (const item of recipe.ingredients) {
    const ing = ingredient(item.id);
    if (ing.pantry) continue;
    const need = item.grams / recipe.servings;
    let have = stock.get(item.id) ?? 0;
    have += packagesFor(need - have, ing.package) * ing.package;
    stock.set(item.id, have - need);
  }
}

/**
 * Ein Planungsdurchgang für die gewählten Tage.
 * 1. Vorlieben (Beilagen, Eiweiß, Gemüse) zuerst: es kommen nur Rezepte in Frage,
 *    die (fast) so gut passen wie das beste noch verfügbare.
 * 2. Budget: gerechnet wird mit dem echten Einkauf (ganze Packungen); Rezepte, die Reste
 *    schon gekaufter Packungen aufbrauchen, sind günstiger und werden bevorzugt.
 * Für Abwechslung wird aus den passendsten Rezepten zufällig gewählt; jedes Rezept kommt
 * erst wieder dran, wenn alle anderen seiner Art einmal dran waren.
 */
function planOnce({ dates, budget, dishesPerDay, preferences, allowed }: PlanSettings): PlannedDay[] {
  const slots = DAY_SLOTS[Math.min(Math.max(dishesPerDay, 1), 6)];
  const pools: Record<Meal, Recipe[]> = { breakfast: [], main: [], snack: [] };
  const stock = new Map<string, number>();
  let spent = 0;
  let left = dates.length * slots.length;
  const reservePerDish = (budget / Math.max(left, 1)) * 0.6;

  return dates.map((date, day) => ({
    date,
    dishes: slots.map((meal, i) => {
      if (pools[meal].length === 0) {
        const ofMeal = RECIPES.filter((r) => r.meal === meal);
        const fitting = allowed ? ofMeal.filter(allowed) : ofMeal;
        // Falls (fast) nichts passt, lieber alle Rezepte dieser Art nehmen als gar keins
        pools[meal] = shuffle(fitting.length ? fitting : ofMeal);
      }
      // Bezahlbar ist, was für jedes übrige Gericht noch gut die Hälfte des Durchschnitts
      // übrig lässt (spätere Gerichte nutzen oft Reste). So darf eine Packung Hähnchen am
      // Anfang mehr kosten, wenn ihr Rest später weiterverwendet wird.
      const affordable = budget - spent - (left - 1) * reservePerDish;
      const ranked = pools[meal]
        .map((recipe) => ({ recipe, cost: extraCost(recipe, stock), score: preferenceScore(recipe, preferences) }))
        .sort((a, b) => a.cost - b.cost);
      const fitting = ranked.filter((c) => c.cost <= affordable);
      const base = fitting.length ? fitting : ranked.slice(0, 8);
      const best = Math.max(...base.map((c) => c.score));
      const choices = base.filter((c) => c.score >= best - 1).slice(0, 4);
      const { recipe, cost } = choices[Math.floor(Math.random() * choices.length)];
      pools[meal] = pools[meal].filter((r) => r !== recipe);
      useStock(recipe, stock);
      spent += cost;
      left -= 1;
      return { id: `${day}-${i}`, recipe };
    }),
  }));
}

/** Einkaufskosten (ganze Packungen, ohne Grundvorrat) für den Plan. */
export function shoppingCost(days: PlannedDay[]): number {
  return shoppingList(days)
    .filter((i) => !i.pantry)
    .reduce((s, i) => s + i.cost, 0);
}

/**
 * Plant mehrmals mit Zufall und nimmt den besten Plan: zuerst einer, der ins Budget passt,
 * dann der mit den meisten Treffern bei den Vorlieben, dann der günstigste.
 */
export function suggestDishes(settings: PlanSettings): PlannedDay[] {
  let best: { plan: PlannedDay[]; fits: boolean; score: number; cost: number } | null = null;
  for (let attempt = 0; attempt < 30; attempt++) {
    const plan = planOnce(settings);
    const cost = shoppingCost(plan);
    const fits = cost <= settings.budget;
    const score = plan.reduce(
      (n, d) => n + d.dishes.reduce((m, x) => m + preferenceScore(x.recipe, settings.preferences), 0),
      0,
    );
    const better =
      !best ||
      (fits && !best.fits) ||
      (fits === best.fits && (fits ? score > best.score || (score === best.score && cost < best.cost) : cost < best.cost));
    if (better) best = { plan, fits, score, cost };
  }
  return best!.plan;
}

/** Summe der Portionspreise (was die geplanten Gerichte anteilig kosten). */
export function totalCost(days: PlannedDay[]): number {
  return days.reduce((sum, d) => sum + d.dishes.reduce((s, x) => s + x.recipe.pricePerServing, 0), 0);
}

export function dayTotals(day: PlannedDay) {
  return day.dishes.reduce(
    (t, { recipe }) => ({
      kcal: t.kcal + recipe.perServing.kcal,
      protein: t.protein + recipe.perServing.protein,
      carbs: t.carbs + recipe.perServing.carbs,
      fat: t.fat + recipe.perServing.fat,
      cost: t.cost + recipe.pricePerServing,
    }),
    { kcal: 0, protein: 0, carbs: 0, fat: 0, cost: 0 },
  );
}

export type ShoppingItem = {
  id: string;
  name: string;
  aisle: string;
  pantry: boolean;
  /** benötigte Menge in g bzw. ml */
  grams: number;
  /** Anzahl zu kaufender Packungen */
  packages: number;
  packageSize: number;
  cost: number;
};

/** Einkaufsliste aus dem Plan: Mengen zusammenrechnen und auf ganze Packungen aufrunden. */
export function shoppingList(days: PlannedDay[]): ShoppingItem[] {
  const grams = new Map<string, number>();
  for (const day of days) {
    for (const { recipe } of day.dishes) {
      for (const item of recipe.ingredients) {
        grams.set(item.id, (grams.get(item.id) ?? 0) + item.grams / recipe.servings);
      }
    }
  }
  return [...grams].map(([id, g]) => {
    const ing = ingredient(id);
    const packages = packagesFor(g, ing.package);
    return {
      id,
      name: ing.name,
      aisle: ing.aisle,
      pantry: ing.pantry,
      grams: Math.round(g),
      packages,
      packageSize: ing.package,
      cost: packages * ing.price,
    };
  });
}
