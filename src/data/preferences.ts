// Vorlieben beim Planen: welche Beilagen, Eiweißquellen und Gemüse bevorzugt werden.
// Jede Option steht für eine oder mehrere Zutaten aus data/zutaten.csv.
import type { Recipe } from './types';

export type PreferenceGroup = 'carbs' | 'protein' | 'veggies';
export type Preferences = Record<PreferenceGroup, string[]>;

export const EMPTY_PREFERENCES: Preferences = { carbs: [], protein: [], veggies: [] };

export const PREFERENCE_OPTIONS: Record<PreferenceGroup, Record<string, string[]>> = {
  carbs: {
    Kartoffeln: ['kartoffeln'],
    Süßkartoffeln: ['suesskartoffel'],
    Nudeln: ['spaghetti', 'nudeln', 'vollkornnudeln'],
    Reis: ['reis', 'naturreis'],
    Brot: ['vollkornbrot', 'mischbrot', 'toast', 'broetchen', 'tortilla'],
    'Couscous & Bulgur': ['couscous', 'bulgur'],
    Quinoa: ['quinoa'],
    Haferflocken: ['haferflocken'],
  },
  protein: {
    Hähnchen: ['haehnchenbrust'],
    Pute: ['putenbrust'],
    Rind: ['rinderhack'],
    Schwein: ['kochschinken'],
    Fisch: ['lachs', 'seelachs', 'thunfisch'],
    Eier: ['eier'],
    Tofu: ['tofu'],
    Hülsenfrüchte: ['rote_linsen', 'linsen', 'kichererbsen', 'kidneybohnen', 'weisse_bohnen', 'hummus'],
    Käse: ['gouda', 'mozzarella', 'feta', 'parmesan', 'halloumi', 'huettenkaese'],
    'Quark & Joghurt': ['magerquark', 'skyr', 'joghurt'],
  },
  veggies: {
    Brokkoli: ['brokkoli', 'brokkoli_tk'],
    Blumenkohl: ['blumenkohl'],
    Paprika: ['paprika'],
    Tomaten: ['tomaten', 'cherrytomaten', 'tomaten_dose', 'passierte_tomaten'],
    Zucchini: ['zucchini'],
    Aubergine: ['aubergine'],
    Möhren: ['moehren'],
    Spinat: ['spinat'],
    Erbsen: ['erbsen'],
    Pilze: ['champignons'],
    Kohl: ['weisskohl', 'rotkohl', 'kohlrabi'],
    Lauch: ['lauch'],
    Kürbis: ['kuerbis'],
    Gurke: ['gurke'],
    Salat: ['eisbergsalat', 'rucola'],
    Mais: ['mais'],
    Avocado: ['avocado'],
  },
};

export const PREFERENCE_TITLES: Record<PreferenceGroup, string> = {
  carbs: 'Beilagen',
  protein: 'Eiweiß',
  veggies: 'Gemüse',
};

/**
 * Wie gut ein Rezept zu den Vorlieben passt (höher = besser, 0 = egal).
 * Je Gruppe mit Auswahl: +2, wenn eine gewählte Option drin ist; −2, wenn nur
 * nicht gewählte Optionen dieser Gruppe drin sind (z. B. Rind, obwohl nur Hähnchen gewählt).
 * Gemüse zählt sanfter: +1 je gewähltem Gemüse, kein Abzug.
 * Beilagen und Eiweiß zählen nur bei Hauptgerichten (Frühstück und Snacks bleiben frei).
 */
export function preferenceScore(recipe: Recipe, prefs: Preferences): number {
  const ids = new Set(recipe.ingredients.map((i) => i.id));
  const has = (group: PreferenceGroup, option: string) =>
    PREFERENCE_OPTIONS[group][option].some((id) => ids.has(id));
  let score = 0;

  for (const group of recipe.meal === 'main' ? (['carbs', 'protein'] as const) : []) {
    const chosen = prefs[group];
    if (!chosen.length) continue;
    if (chosen.some((o) => has(group, o))) score += 2;
    else if (Object.keys(PREFERENCE_OPTIONS[group]).some((o) => has(group, o))) score -= 2;
  }
  score += prefs.veggies.filter((o) => has('veggies', o)).length;
  return score;
}
