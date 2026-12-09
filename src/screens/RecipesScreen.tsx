import { ListIcon, ListRow, ListSection, Screen } from '../components/ios';
import { useTheme } from '../theme';

/** Rezeptübersicht (vorerst Platzhalter). */
export function RecipesScreen() {
  const { colors } = useTheme();

  return (
    <Screen title="Rezepte">
      <ListSection header="Kategorien" footer="Rezepte folgen bald.">
        <ListRow title="Frühstück" value="0" leading={<ListIcon symbol="☀︎" color={colors.systemOrange} />} />
        <ListRow title="Mittagessen" value="0" leading={<ListIcon symbol="◐" color={colors.systemGreen} />} />
        <ListRow title="Abendessen" value="0" leading={<ListIcon symbol="☾" color={colors.systemIndigo} />} />
        <ListRow title="Snacks" value="0" leading={<ListIcon symbol="✦" color={colors.systemPink} />} />
      </ListSection>
    </Screen>
  );
}
