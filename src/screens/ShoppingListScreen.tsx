import { ListRow, ListSection, Screen } from '../components/ios';
import { ShoppingItem, shoppingList, usePlan } from '../state/plan';
import { euro } from '../utils/format';

// Reihenfolge der Abteilungen wie beim Gang durch einen typischen Discounter
const AISLES = ['Obst & Gemüse', 'Brot', 'Kühlregal', 'Fleisch & Fisch', 'Tiefkühl', 'Konserven', 'Trockenwaren'];

function amount(item: ShoppingItem): string {
  const size = item.packageSize >= 1000 ? `${item.packageSize / 1000} kg` : `${item.packageSize} g`;
  return `${item.packages} × ${size}`;
}

/** Einkaufsliste: alle Zutaten aus dem Wochenplan, auf ganze Packungen gerundet, nach Abteilung. */
export function ShoppingListScreen() {
  const { plan } = usePlan();

  if (!plan) {
    return (
      <Screen title="Einkaufsliste">
        <ListSection footer="Hier landen alle Zutaten aus deinem Wochenplan – sortiert nach Abteilung im Supermarkt.">
          <ListRow title="Noch keine Artikel" subtitle="Plane zuerst deine Woche" />
        </ListSection>
      </Screen>
    );
  }

  const items = shoppingList(plan).sort((a, b) => a.name.localeCompare(b.name, 'de'));
  const toBuy = items.filter((i) => !i.pantry);
  const pantry = items.filter((i) => i.pantry);
  const total = toBuy.reduce((s, i) => s + i.cost, 0);

  return (
    <Screen title="Einkaufsliste">
      <ListSection footer="Ganze Packungen zu Normalpreisen von Aldi und Lidl. Reste bleiben für die nächste Woche.">
        <ListRow title="Artikel" value={String(toBuy.length)} />
        <ListRow title="Einkauf ca." value={euro(total)} />
      </ListSection>

      {AISLES.map((aisle) => {
        const list = toBuy.filter((i) => i.aisle === aisle);
        if (!list.length) return null;
        return (
          <ListSection key={aisle} header={aisle}>
            {list.map((i) => (
              <ListRow key={i.id} title={i.name} subtitle={`${amount(i)} · benötigt ${i.grams} g`} value={euro(i.cost)} />
            ))}
          </ListSection>
        );
      })}

      {pantry.length ? (
        <ListSection header="Grundvorrat" footer="Hast du meist zu Hause. Nur kaufen, wenn es fehlt.">
          {pantry.map((i) => (
            <ListRow key={i.id} title={i.name} subtitle={`benötigt ${i.grams} g`} />
          ))}
        </ListSection>
      ) : null}
    </Screen>
  );
}
