import { ListIcon, ListRow, ListSection, Screen } from '../components/ios';
import { useTheme } from '../theme';

/** Übersicht: Infos zum heutigen Tag (vorerst Platzhalter). */
export function HomeScreen() {
  const theme = useTheme();
  const today = new Date().toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <Screen title="Übersicht" overline={today}>
      <ListSection header="Heute essen" footer="Sobald dein Wochenplan steht, siehst du hier die Mahlzeiten des Tages.">
        <ListRow title="Frühstück" value="Noch offen" leading={<ListIcon symbol="☀︎" color={theme.colors.systemOrange} />} />
        <ListRow title="Mittagessen" value="Noch offen" leading={<ListIcon symbol="◐" color={theme.colors.systemGreen} />} />
        <ListRow title="Abendessen" value="Noch offen" leading={<ListIcon symbol="☾" color={theme.colors.systemIndigo} />} />
      </ListSection>

      <ListSection header="Tagesziel">
        <ListRow title="Kalorien" value="–" />
        <ListRow title="Eiweiß" value="–" />
        <ListRow title="Budget heute" value="–" />
      </ListSection>
    </Screen>
  );
}
