// Gespeicherter Essensplan: welche Rezepte an welchem Tag, mit Portionsgröße (für 1 Person).
// Vorerst nur im Speicher der App (geht beim Neustart verloren).
import { ReactNode, createContext, useContext, useState } from 'react';

import { Meal, Preferences, RECIPES, Recipe, Targets, ingredient, preferenceScore } from '../data';

/** portions: 1 = eine Rezeptportion; größer/kleiner, damit der Tag die Kalorienziele trifft */
export type PlannedDish = { id: string; recipe: Recipe; portions: number };
export type PlannedDay = { date: Date; dishes: PlannedDish[] };

export type PlanSettings = {
  /** Gewählte Tage, sortiert */
  dates: Date[];
  budget: number;
  dishesPerDay: number;
  preferences: Preferences;
  /** Tagesziele aus dem Profil; danach richten sich Portionen und Rezeptauswahl */
  targets: Targets;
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

/** Anteil am Tagesbedarf je Mahlzeit (wird pro Tag auf 100 % hochgerechnet) */
const MEAL_SHARE: Record<Meal, number> = { breakfast: 0.25, main: 0.35, snack: 0.1 };

/** Portionen in Vierteln, zwischen ½ und 3 */
const MIN_PORTIONS = 0.5;
const MAX_PORTIONS = 3;
function roundPortions(p: number): number {
  return Math.min(MAX_PORTIONS, Math.max(MIN_PORTIONS, Math.round(p * 4) / 4));
}

/** Portionen, damit ein Rezept ungefähr `kcal` liefert */
function portionsFor(recipe: Recipe, kcal: number): number {
  return roundPortions(kcal / Math.max(recipe.perServing.kcal, 1));
}

/** Wie weit der Eiweißanteil eines Rezepts vom Ziel abweicht (0 = genau richtig) */
function macroDistance(recipe: Recipe, targets: Targets): number {
  const want = (targets.protein * 4) / Math.max(targets.kcal, 1);
  const has = (recipe.perServing.protein * 4) / Math.max(recipe.perServing.kcal, 1);
  // Zu wenig Eiweiß wiegt doppelt so schwer wie zu viel
  return has < want ? (want - has) * 2 : has - want;
}

function shuffle<T>(items: T[]): T[] {
  return [...items].sort(() => Math.random() - 0.5);
}

/** Packungen, die man für eine Menge kaufen muss (5 % Toleranz gegen Rundungsreste). */
function packagesFor(grams: number, packageSize: number): number {
  return grams <= 0 ? 0 : Math.max(1, Math.ceil(grams / packageSize - 0.05));
}

/** Was ein Gericht beim Einkauf zusätzlich kostet, wenn Reste aus `stock` genutzt werden. */
function extraCost(recipe: Recipe, portions: number, stock: Map<string, number>): number {
  let cost = 0;
  for (const item of recipe.ingredients) {
    const ing = ingredient(item.id);
    if (ing.pantry) continue;
    const missing = (item.grams / recipe.servings) * portions - (stock.get(item.id) ?? 0);
    cost += packagesFor(missing, ing.package) * ing.price;
  }
  return cost;
}

/** Kauft fehlende Packungen ein und zieht den Verbrauch vom Vorrat ab. */
function useStock(recipe: Recipe, portions: number, stock: Map<string, number>): void {
  for (const item of recipe.ingredients) {
    const ing = ingredient(item.id);
    if (ing.pantry) continue;
    const need = (item.grams / recipe.servings) * portions;
    let have = stock.get(item.id) ?? 0;
    have += packagesFor(need - have, ing.package) * ing.package;
    stock.set(item.id, have - need);
  }
}

/** Rezepte einer Mahlzeitart, die erlaubt sind (falls keins passt: alle dieser Art) */
function recipesFor(meal: Meal, allowed?: (r: Recipe) => boolean): Recipe[] {
  const ofMeal = RECIPES.filter((r) => r.meal === meal);
  const fitting = allowed ? ofMeal.filter(allowed) : ofMeal;
  return fitting.length ? fitting : ofMeal;
}

/**
 * Aus Kandidaten wählen: zuerst Vorlieben, dann die günstigsten, davon die mit dem
 * passendsten Eiweißanteil, daraus zufällig eins (für Abwechslung).
 */
function pick<T extends { recipe: Recipe; cost: number; score: number }>(base: T[], targets: Targets): T {
  const best = Math.max(...base.map((c) => c.score));
  const choices = base
    .filter((c) => c.score >= best - 1)
    .sort((a, b) => a.cost - b.cost)
    .slice(0, 10)
    .sort((a, b) => macroDistance(a.recipe, targets) - macroDistance(b.recipe, targets))
    .slice(0, 4);
  return choices[Math.floor(Math.random() * choices.length)];
}

/**
 * Ein Planungsdurchgang für die gewählten Tage.
 * 1. Jede Mahlzeit bekommt einen Anteil am Kalorienziel; die Portion wird so groß gewählt,
 *    dass das Rezept diesen Anteil ungefähr liefert. Am Ende eines Tages werden alle Portionen
 *    so angepasst, dass der Tag das Kalorienziel trifft.
 * 2. Vorlieben (Beilagen, Eiweiß, Gemüse) zuerst, dann Rezepte mit passendem Eiweißanteil.
 * 3. Budget: gerechnet wird mit dem echten Einkauf (ganze Packungen); Rezepte, die Reste
 *    schon gekaufter Packungen aufbrauchen, sind günstiger und werden bevorzugt.
 * Jedes Rezept kommt erst wieder dran, wenn alle anderen seiner Art einmal dran waren.
 */
function planOnce({ dates, budget, dishesPerDay, preferences, targets, allowed }: PlanSettings): PlannedDay[] {
  const slots = DAY_SLOTS[Math.min(Math.max(dishesPerDay, 1), 6)];
  const shareSum = slots.reduce((n, m) => n + MEAL_SHARE[m], 0);
  const pools: Record<Meal, Recipe[]> = { breakfast: [], main: [], snack: [] };
  const stock = new Map<string, number>();
  let spent = 0;
  let left = dates.length * slots.length;
  const reservePerDish = (budget / Math.max(left, 1)) * 0.6;

  return dates.map((date, day) => {
    const dishes: PlannedDish[] = slots.map((meal, i) => {
      if (pools[meal].length === 0) pools[meal] = shuffle(recipesFor(meal, allowed));
      const slotKcal = (targets.kcal * MEAL_SHARE[meal]) / shareSum;
      // Bezahlbar ist, was für jedes übrige Gericht noch gut die Hälfte des Durchschnitts
      // übrig lässt (spätere Gerichte nutzen oft Reste).
      const affordable = budget - spent - (left - 1) * reservePerDish;
      const ranked = pools[meal].map((recipe) => {
        const portions = portionsFor(recipe, slotKcal);
        return {
          recipe,
          portions,
          cost: extraCost(recipe, portions, stock),
          score: preferenceScore(recipe, preferences),
        };
      });
      const fitting = ranked.filter((c) => c.cost <= affordable);
      const base = fitting.length ? fitting : [...ranked].sort((a, b) => a.cost - b.cost).slice(0, 8);
      const { recipe, portions, cost } = pick(base, targets);
      pools[meal] = pools[meal].filter((r) => r !== recipe);
      spent += cost;
      left -= 1;
      return { id: `${day}-${i}`, recipe, portions };
    });

    // Feinabstimmung: alle Portionen des Tages gemeinsam auf das Kalorienziel bringen
    const kcal = dishes.reduce((n, d) => n + d.recipe.perServing.kcal * d.portions, 0);
    const factor = targets.kcal / Math.max(kcal, 1);
    for (const d of dishes) {
      d.portions = roundPortions(d.portions * factor);
      useStock(d.recipe, d.portions, stock);
    }
    return { date, dishes };
  });
}

/** Einkaufskosten (ganze Packungen, ohne Grundvorrat) für den Plan. */
export function shoppingCost(days: PlannedDay[]): number {
  return shoppingList(days)
    .filter((i) => !i.pantry)
    .reduce((s, i) => s + i.cost, 0);
}

/** Wie weit die Tage im Schnitt von Kalorien- und Eiweißziel entfernt sind (0 = perfekt) */
function targetDeviation(plan: PlannedDay[], targets: Targets): number {
  return plan.reduce((n, day) => {
    const t = dayTotals(day);
    return (
      n +
      Math.abs(t.kcal - targets.kcal) / Math.max(targets.kcal, 1) +
      Math.max(0, targets.protein - t.protein) / Math.max(targets.protein, 1)
    );
  }, 0);
}

/**
 * Plant mehrmals mit Zufall und nimmt den besten Plan: zuerst einer, der ins Budget passt,
 * dann der mit der besten Mischung aus Vorlieben und Nähe zu den Tageszielen, dann der günstigste.
 */
export function suggestDishes(settings: PlanSettings): PlannedDay[] {
  let best: { plan: PlannedDay[]; fits: boolean; score: number; cost: number } | null = null;
  for (let attempt = 0; attempt < 30; attempt++) {
    const plan = planOnce(settings);
    const cost = shoppingCost(plan);
    const fits = cost <= settings.budget;
    const prefs = plan.reduce(
      (n, d) => n + d.dishes.reduce((m, x) => m + preferenceScore(x.recipe, settings.preferences), 0),
      0,
    );
    // Je 10 % Abweichung vom Ziel zählen wie ein verfehlter Vorlieben-Punkt
    const score = prefs - targetDeviation(plan, settings.targets) * 10;
    const better =
      !best ||
      (fits && !best.fits) ||
      (fits === best.fits &&
        (fits ? score > best.score || (score === best.score && cost < best.cost) : cost < best.cost));
    if (better) best = { plan, fits, score, cost };
  }
  return best!.plan;
}

/**
 * Ersetzt ein Gericht durch ein anderes derselben Mahlzeitart, das noch nicht im Plan ist.
 * Die Portion wird so gewählt, dass der Tag ungefähr gleich viele Kalorien behält.
 */
export function replaceDish(
  plan: PlannedDay[],
  dayIndex: number,
  dishId: string,
  settings: PlanSettings,
): PlannedDay[] {
  const old = plan[dayIndex].dishes.find((d) => d.id === dishId);
  if (!old) return plan;
  const used = new Set(plan.flatMap((d) => d.dishes.map((x) => x.recipe.id)));
  const pool = recipesFor(old.recipe.meal, settings.allowed);
  const fresh = pool.filter((r) => !used.has(r.id));
  const candidates = (fresh.length ? fresh : pool.filter((r) => r.id !== old.recipe.id)).map((recipe) => {
    const portions = portionsFor(recipe, old.recipe.perServing.kcal * old.portions);
    return {
      recipe,
      portions,
      cost: (recipe.pricePerServing * portions) / Math.max(settings.budget, 1),
      score: preferenceScore(recipe, settings.preferences),
    };
  });
  if (!candidates.length) return plan;
  const next = pick(shuffle(candidates), settings.targets);
  const dish: PlannedDish = { id: `${dishId}r`, recipe: next.recipe, portions: next.portions };
  return plan.map((d, i) => (i === dayIndex ? { ...d, dishes: d.dishes.map((x) => (x.id === dishId ? dish : x)) } : d));
}

/** Summe der Portionspreise (was die geplanten Gerichte anteilig kosten). */
export function totalCost(days: PlannedDay[]): number {
  return days.reduce((sum, d) => sum + d.dishes.reduce((s, x) => s + x.recipe.pricePerServing * x.portions, 0), 0);
}

export function dayTotals(day: PlannedDay) {
  return day.dishes.reduce(
    (t, { recipe, portions }) => ({
      kcal: t.kcal + Math.round(recipe.perServing.kcal * portions),
      protein: t.protein + recipe.perServing.protein * portions,
      carbs: t.carbs + recipe.perServing.carbs * portions,
      fat: t.fat + recipe.perServing.fat * portions,
      cost: t.cost + recipe.pricePerServing * portions,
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
    for (const { recipe, portions } of day.dishes) {
      for (const item of recipe.ingredients) {
        grams.set(item.id, (grams.get(item.id) ?? 0) + (item.grams / recipe.servings) * portions);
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
