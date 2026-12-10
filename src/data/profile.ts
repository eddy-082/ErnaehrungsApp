// Persönliches Profil: Ziel, Körperdaten, Ernährungsform, Unverträglichkeiten, Budget, Supermarkt.
// Daraus berechnet die App die Tagesziele (Kalorien und Makros) und filtert die Rezepte.
import type { Diet, Recipe } from './types';
import { EMPTY_PREFERENCES, Preferences } from './preferences';

export type Goal = 'lose' | 'keep' | 'gain';
export type Sex = 'female' | 'male';
export type Activity = 'low' | 'medium' | 'high';
export type Market = 'aldi' | 'lidl' | 'rewe' | 'edeka' | 'kaufland' | 'penny' | 'netto';
export type Intolerance = 'lactose' | 'gluten' | 'nuts' | 'egg' | 'soy' | 'fish';

/** Tagesziele: kcal, sonst Gramm */
export type Targets = { kcal: number; protein: number; carbs: number; fat: number };

export type Profile = {
  /** true, sobald die Einrichtung beim ersten Start abgeschlossen ist */
  onboarded: boolean;
  name: string;
  goal: Goal;
  sex: Sex;
  age: number;
  /** cm */
  height: number;
  /** kg */
  weight: number;
  activity: Activity;
  diet: Diet;
  intolerances: Intolerance[];
  /** Euro pro Woche */
  budget: number;
  /** Supermärkte, in denen eingekauft wird (mindestens einer) */
  markets: Market[];
  preferences: Preferences;
  /** Eigene Tagesziele; null = automatisch aus Körperdaten und Ziel berechnet */
  customTargets: Targets | null;
};

export const DEFAULT_PROFILE: Profile = {
  onboarded: false,
  name: '',
  goal: 'keep',
  sex: 'female',
  age: 30,
  height: 170,
  weight: 70,
  activity: 'medium',
  diet: 'meat',
  intolerances: [],
  budget: 50,
  markets: ['aldi', 'lidl'],
  preferences: EMPTY_PREFERENCES,
  customTargets: null,
};

type Option = { emoji: string; title: string; subtitle?: string };

export const GOALS: Record<Goal, Option> = {
  lose: { emoji: '📉', title: 'Abnehmen', subtitle: 'Etwas weniger essen, satt bleiben' },
  keep: { emoji: '⚖️', title: 'Gewicht halten', subtitle: 'Ausgewogen und abwechslungsreich' },
  gain: { emoji: '💪', title: 'Muskeln aufbauen', subtitle: 'Mehr Energie und viel Eiweiß' },
};

export const ACTIVITIES: Record<Activity, Option> = {
  low: { emoji: '🛋️', title: 'Wenig aktiv', subtitle: 'Meist sitzend, kaum Sport' },
  medium: { emoji: '🚶', title: 'Etwas aktiv', subtitle: 'Viel zu Fuß oder 1–3× Sport pro Woche' },
  high: { emoji: '🏃', title: 'Sehr aktiv', subtitle: 'Körperliche Arbeit oder 4× Sport und mehr' },
};

export const DIETS: Record<Diet, Option> = {
  meat: { emoji: '🍗', title: 'Alles', subtitle: 'Mit Fleisch und Fisch' },
  fish: { emoji: '🐟', title: 'Pescetarisch', subtitle: 'Kein Fleisch, aber Fisch' },
  vegetarian: { emoji: '🥕', title: 'Vegetarisch', subtitle: 'Kein Fleisch und kein Fisch' },
  vegan: { emoji: '🌱', title: 'Vegan', subtitle: 'Nur pflanzlich' },
};

export const INTOLERANCES: Record<Intolerance, { emoji: string; title: string; ingredients: string[] }> = {
  lactose: {
    emoji: '🥛',
    title: 'Laktose',
    ingredients: [
      'milch',
      'joghurt',
      'skyr',
      'magerquark',
      'huettenkaese',
      'schmand',
      'sahne',
      'butter',
      'gouda',
      'mozzarella',
      'feta',
      'parmesan',
      'halloumi',
    ],
  },
  gluten: {
    emoji: '🌾',
    title: 'Gluten',
    ingredients: [
      'weizenmehl',
      'spaghetti',
      'nudeln',
      'vollkornnudeln',
      'couscous',
      'bulgur',
      'vollkornbrot',
      'mischbrot',
      'toast',
      'broetchen',
      'tortilla',
      'haferflocken',
      'sojasauce',
    ],
  },
  nuts: { emoji: '🥜', title: 'Nüsse', ingredients: ['erdnussmus', 'walnuesse', 'mandeln'] },
  egg: { emoji: '🥚', title: 'Ei', ingredients: ['eier'] },
  soy: { emoji: '🫘', title: 'Soja', ingredients: ['tofu', 'sojadrink', 'sojasauce'] },
  fish: { emoji: '🐟', title: 'Fisch', ingredients: ['thunfisch', 'lachs', 'seelachs'] },
};

export const MARKETS: Record<Market, Option> = {
  aldi: { emoji: '🛒', title: 'Aldi' },
  lidl: { emoji: '🛍️', title: 'Lidl' },
  rewe: { emoji: '🧺', title: 'Rewe' },
  edeka: { emoji: '🏪', title: 'Edeka' },
  kaufland: { emoji: '🏬', title: 'Kaufland' },
  penny: { emoji: '🪙', title: 'Penny' },
  netto: { emoji: '🏷️', title: 'Netto' },
};

/** z. B. "Aldi, Lidl" oder "Aldi, Lidl +2" */
export function marketsLabel(markets: Market[]): string {
  const names = markets.map((m) => MARKETS[m].title);
  return names.length > 2 ? `${names.slice(0, 2).join(', ')} +${names.length - 2}` : names.join(', ');
}

/** Welche Rezept-Ernährungsformen zu einer Ernährungsform des Profils passen */
const ALLOWED_DIETS: Record<Diet, Diet[]> = {
  meat: ['vegan', 'vegetarian', 'fish', 'meat'],
  fish: ['vegan', 'vegetarian', 'fish'],
  vegetarian: ['vegan', 'vegetarian'],
  vegan: ['vegan'],
};

/** Passt ein Rezept zu Ernährungsform und Unverträglichkeiten? */
export function recipeFits(recipe: Recipe, profile: Pick<Profile, 'diet' | 'intolerances'>): boolean {
  if (!ALLOWED_DIETS[profile.diet].includes(recipe.diet)) return false;
  const banned = new Set(profile.intolerances.flatMap((i) => INTOLERANCES[i].ingredients));
  return !recipe.ingredients.some((i) => banned.has(i.id));
}

/**
 * Tagesziele aus Körperdaten und Ziel.
 * Grundumsatz nach Mifflin-St Jeor × Aktivitätsfaktor; Abnehmen −400 kcal, Aufbauen +300 kcal.
 * Eiweiß 1,6–2,0 g pro kg, Fett 30 % der Kalorien, Rest Kohlenhydrate.
 */
export function calculateTargets(p: Pick<Profile, 'goal' | 'sex' | 'age' | 'height' | 'weight' | 'activity'>): Targets {
  const bmr = 10 * p.weight + 6.25 * p.height - 5 * p.age + (p.sex === 'male' ? 5 : -161);
  const factor = { low: 1.3, medium: 1.5, high: 1.7 }[p.activity];
  const adjust = { lose: -400, keep: 0, gain: 300 }[p.goal];
  const kcal = Math.round((bmr * factor + adjust) / 50) * 50;
  const protein = Math.round(p.weight * { lose: 1.8, keep: 1.6, gain: 2.0 }[p.goal]);
  const fat = Math.round((kcal * 0.3) / 9);
  const carbs = Math.max(0, Math.round((kcal - protein * 4 - fat * 9) / 4));
  return { kcal, protein, carbs, fat };
}

export function targetsOf(profile: Profile): Targets {
  return profile.customTargets ?? calculateTargets(profile);
}
