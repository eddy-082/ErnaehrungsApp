import { ListRow, ListSection, Screen } from '../components/ios';

/** Übersicht: Infos zum heutigen Tag (vorerst Platzhalter). */
export function HomeScreen() {
  const today = new Date().toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <Screen title="Übersicht" overline={today}>
      <ListSection
        header="Mahlzeiten"
        footer="Du entscheidest selbst, wie oft du am Tag isst. Sobald dein Wochenplan steht, siehst du hier die Mahlzeiten von heute."
      >
        <ListRow title="Noch keine Mahlzeiten geplant" subtitle="Plane zuerst deine Woche" />
      </ListSection>

      <ListSection header="Tagesziel">
        <ListRow title="Kalorien" value="–" />
        <ListRow title="Eiweiß" value="–" />
        <ListRow title="Budget heute" value="–" />
      </ListSection>
    </Screen>
  );
}
