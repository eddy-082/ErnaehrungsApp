import { View } from 'react-native';

import { ListIcon, ListRow, ListSection, Screen, Switch, Symbol } from '../components/ios';
import { useAppearance, useTheme } from '../theme';

/** Profil mit persönlichen Angaben und Einstellungen. */
export function ProfileScreen() {
  const theme = useTheme();
  const { dark, setDark } = useAppearance();
  const avatar = theme.sizes.avatar;

  return (
    <Screen title="Profil">
      <ListSection>
        <ListRow
          title="Dein Profil"
          subtitle="Noch nicht eingerichtet"
          leading={
            <View
              style={{
                width: avatar,
                height: avatar,
                borderRadius: theme.radius.pill,
                backgroundColor: theme.colors.systemGray,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Symbol name="person" size={avatar * 0.6} color="#FFFFFF" filled />
            </View>
          }
        />
      </ListSection>

      <ListSection header="Über dich" footer="Daraus erstellt die App später deinen Plan.">
        <ListRow title="Name" value="–" />
        <ListRow title="Ernährungsweise" value="–" />
        <ListRow title="Ziel" value="–" />
        <ListRow title="Wochenbudget" value="–" />
        <ListRow title="Supermarkt" value="–" />
      </ListSection>

      <ListSection header="Einstellungen">
        <ListRow
          title="Dunkelmodus"
          leading={<ListIcon symbol="☾" color={theme.colors.systemIndigo} />}
          trailing={<Switch value={dark} onValueChange={setDark} accessibilityLabel="Dunkelmodus" />}
        />
      </ListSection>
    </Screen>
  );
}
