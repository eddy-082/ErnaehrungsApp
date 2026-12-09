import { ListIcon, ListRow, ListSection, Screen } from '../components/ios';
import { useTheme } from '../theme';

/** Rezeptübersicht (vorerst Platzhalter). */
export function RecipesScreen() {
  const { colors } = useTheme();

  return (
    <Screen title="Rezepte">
      <ListSection footer="Rezepte passend zu deiner Ernährung folgen bald.">
        <ListRow title="Alle Rezepte" value="0" leading={<ListIcon symbol="☰" color={colors.systemOrange} />} />
        <ListRow title="Favoriten" value="0" leading={<ListIcon symbol="★" color={colors.systemYellow} />} />
        <ListRow title="Schnell und einfach" value="0" leading={<ListIcon symbol="⏱︎" color={colors.systemGreen} />} />
      </ListSection>
    </Screen>
  );
}
