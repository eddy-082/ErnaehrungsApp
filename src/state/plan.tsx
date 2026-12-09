// Gespeicherter Essensplan: welche Gerichte an welchem Tag.
// Vorerst nur im Speicher der App (geht beim Neustart verloren).
import { ReactNode, createContext, useContext, useState } from 'react';

import { Dish, SAMPLE_DISHES } from '../data/sampleDishes';
import { addDays } from '../utils/format';

export type PlannedDish = Dish & { id: string };
export type PlannedDay = { date: Date; dishes: PlannedDish[] };

export type PlanSettings = { days: number; budget: number; dishesPerDay: number };

type PlanState = { plan: PlannedDay[] | null; setPlan: (plan: PlannedDay[]) => void };

const PlanContext = createContext<PlanState>({ plan: null, setPlan: () => {} });

export function PlanProvider({ children }: { children: ReactNode }) {
  const [plan, setPlan] = useState<PlannedDay[] | null>(null);
  return <PlanContext.Provider value={{ plan, setPlan }}>{children}</PlanContext.Provider>;
}

export function usePlan(): PlanState {
  return useContext(PlanContext);
}

/**
 * Schlägt Gerichte für den Zeitraum vor, ab heute.
 * Platzhalter: nimmt Beispielgerichte, die ins Budget pro Gericht passen.
 * Später ersetzt durch die echte Berechnung.
 */
export function suggestDishes({ days, budget, dishesPerDay }: PlanSettings): PlannedDay[] {
  const perDish = budget / (days * dishesPerDay);
  const affordable = SAMPLE_DISHES.filter((d) => d.price <= perDish);
  const pool = affordable.length >= 3 ? affordable : SAMPLE_DISHES.slice(0, 5);
  const shuffled = [...pool].sort(() => Math.random() - 0.5);

  const today = new Date();
  let n = 0;
  return Array.from({ length: days }, (_, day) => ({
    date: addDays(today, day),
    dishes: Array.from({ length: dishesPerDay }, (_, i) => ({
      ...shuffled[n++ % shuffled.length],
      id: `${day}-${i}`,
    })),
  }));
}

export function totalCost(days: PlannedDay[]): number {
  return days.reduce((sum, d) => sum + d.dishes.reduce((s, x) => s + x.price, 0), 0);
}
