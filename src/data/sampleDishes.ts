// Beispielgerichte als Platzhalter, bis die echte Berechnung
// (nach Ernährung, Nährwerten und Supermarktpreisen) gebaut ist.
// Preis = geschätzte Kosten pro Portion in Euro.

export type Dish = { name: string; price: number; minutes: number };

export const SAMPLE_DISHES: Dish[] = [
  { name: 'Haferflocken mit Banane', price: 0.8, minutes: 5 },
  { name: 'Pfannkuchen mit Apfel', price: 1.1, minutes: 20 },
  { name: 'Spaghetti mit Tomatensoße', price: 1.2, minutes: 20 },
  { name: 'Kartoffelsuppe', price: 1.3, minutes: 35 },
  { name: 'Rührei mit Vollkornbrot', price: 1.4, minutes: 10 },
  { name: 'Ofenkartoffel mit Kräuterquark', price: 1.4, minutes: 45 },
  { name: 'Linsen-Dal mit Reis', price: 1.5, minutes: 30 },
  { name: 'Joghurt mit Beeren und Nüssen', price: 1.6, minutes: 5 },
  { name: 'Bohneneintopf', price: 1.6, minutes: 40 },
  { name: 'Pasta mit Brokkoli', price: 1.7, minutes: 20 },
  { name: 'Shakshuka', price: 1.8, minutes: 25 },
  { name: 'Chili sin Carne', price: 1.9, minutes: 35 },
  { name: 'Vollkornwrap mit Hummus', price: 2.0, minutes: 10 },
  { name: 'Gemüse-Curry mit Reis', price: 2.2, minutes: 30 },
  { name: 'Thunfischsalat', price: 2.4, minutes: 10 },
  { name: 'Gemüsepfanne mit Tofu', price: 2.6, minutes: 25 },
  { name: 'Quinoa-Salat mit Feta', price: 2.9, minutes: 20 },
  { name: 'Hähnchen mit Ofengemüse', price: 3.5, minutes: 40 },
  { name: 'Rinderhack-Bowl', price: 3.8, minutes: 25 },
  { name: 'Lachs mit Kartoffeln und Spinat', price: 4.8, minutes: 30 },
];
