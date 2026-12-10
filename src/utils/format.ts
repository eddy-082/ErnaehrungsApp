// Kleine Helfer für Anzeige von Geld und Datum (deutsch).

export function euro(value: number): string {
  return value.toLocaleString('de-DE', { style: 'currency', currency: 'EUR' });
}

/** z. B. "Mittwoch, 9. Dez." */
export function dayLabel(date: Date): string {
  return date.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'short' });
}

export function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

export function isSameDay(a: Date, b: Date): boolean {
  return a.toDateString() === b.toDateString();
}

/** Liest Eingaben wie "50", "49,90" oder "49.90" als Zahl. */
export function parseAmount(text: string): number {
  const n = Number(text.replace(',', '.').trim());
  return Number.isFinite(n) ? n : 0;
}

/** z. B. "1 Portion", "1,5 Portionen", "¾ Portion" */
export function portionsLabel(p: number): string {
  const frac: Record<number, string> = { 0.25: '¼', 0.5: '½', 0.75: '¾' };
  const text = frac[p] ?? p.toLocaleString('de-DE', { maximumFractionDigits: 2 });
  return `${text} ${p > 1 ? 'Portionen' : 'Portion'}`;
}
