import { ListRow, ListSection, Screen } from '../components/ios';

/** Einkaufsliste (vorerst Platzhalter). */
export function ShoppingListScreen() {
  return (
    <Screen title="Einkaufsliste">
      <ListSection footer="Hier landen später alle Zutaten aus deinem Wochenplan – sortiert für deinen Supermarkt.">
        <ListRow title="Noch keine Artikel" subtitle="Plane zuerst deine Woche" />
      </ListSection>
    </Screen>
  );
}
