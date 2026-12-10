import { View } from 'react-native';

import { AppText, ListIcon, ListRow, ListSection, Screen, Sheet, Switch } from '../components/ios';
import { ACTIVITIES, DIETS, GOALS, INTOLERANCES, marketsLabel, Targets, targetsOf } from '../data';
import { useProfile } from '../state/profile';
import { useAppearance, useTheme } from '../theme';
import { euro } from '../utils/format';
import {
  ActivityFields,
  BodyFields,
  BudgetFields,
  DietFields,
  GoalFields,
  IntoleranceFields,
  MACRO_EMOJI,
  MarketFields,
  PreferenceFields,
  TargetFields,
  targetColor,
} from './profile/ProfileFields';

export type ProfileField = 'targets' | 'goal' | 'body' | 'diet' | 'shopping' | 'preferences';

const SHEET_TITLE: Record<ProfileField, string> = {
  targets: 'Tagesziele',
  goal: 'Ziel',
  body: 'Über dich',
  diet: 'Ernährung',
  shopping: 'Budget und Supermärkte',
  preferences: 'Vorlieben',
};

/** Profil: Tagesziele, Ernährung, Budget, Angaben zur Person und Einstellungen. */
export function ProfileScreen({ onEdit }: { onEdit: (field: ProfileField) => void }) {
  const theme = useTheme();
  const { colors } = theme;
  const { dark, setDark } = useAppearance();
  const { profile, updateProfile } = useProfile();
  const targets = targetsOf(profile);
  const goal = GOALS[profile.goal];
  const avatar = theme.sizes.avatar;
  const prefCount = Object.values(profile.preferences).reduce((n, l) => n + l.length, 0);

  const macroRow = (key: keyof Targets, title: string, unit: string) => (
    <ListRow
      key={key}
      title={title}
      value={`${targets[key].toLocaleString('de-DE')} ${unit}`}
      leading={<ListIcon emoji={MACRO_EMOJI[key]} color={targetColor(key, colors)} />}
      onPress={() => onEdit('targets')}
    />
  );

  return (
    <Screen title="Profil">
      <ListSection>
        <ListRow
          title={profile.name || 'Dein Profil'}
          subtitle={`${goal.title} · ${targets.kcal.toLocaleString('de-DE')} kcal am Tag`}
          onPress={() => onEdit('body')}
          leading={
            <View
              style={{
                width: avatar,
                height: avatar,
                borderRadius: theme.radius.pill,
                backgroundColor: `${colors.systemOrange}26`,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <AppText variant="title1">{goal.emoji}</AppText>
            </View>
          }
        />
      </ListSection>

      <ListSection
        header="Tagesziele"
        footer={profile.customTargets ? 'Eigene Werte.' : 'Automatisch berechnet aus Ziel, Körperdaten und Aktivität.'}
      >
        {macroRow('kcal', 'Kalorien', 'kcal')}
        {macroRow('protein', 'Eiweiß', 'g')}
        {macroRow('carbs', 'Kohlenhydrate', 'g')}
        {macroRow('fat', 'Fett', 'g')}
      </ListSection>

      <ListSection header="Ziel und Körper">
        <ListRow
          title="Ziel"
          value={goal.title}
          leading={<ListIcon emoji="🎯" color={colors.systemOrange} />}
          onPress={() => onEdit('goal')}
        />
        <ListRow
          title="Körper"
          value={`${profile.height} cm · ${profile.weight.toLocaleString('de-DE')} kg`}
          leading={<ListIcon emoji="🧍" color={colors.systemTeal} />}
          onPress={() => onEdit('body')}
        />
        <ListRow
          title="Aktivität"
          value={ACTIVITIES[profile.activity].title}
          leading={<ListIcon emoji={ACTIVITIES[profile.activity].emoji} color={colors.systemGreen} />}
          onPress={() => onEdit('body')}
        />
      </ListSection>

      <ListSection header="Ernährung">
        <ListRow
          title="Ernährungsform"
          value={DIETS[profile.diet].title}
          leading={<ListIcon emoji={DIETS[profile.diet].emoji} color={colors.systemGreen} />}
          onPress={() => onEdit('diet')}
        />
        <ListRow
          title="Unverträglichkeiten"
          value={
            profile.intolerances.length ? profile.intolerances.map((i) => INTOLERANCES[i].emoji).join(' ') : 'Keine'
          }
          leading={<ListIcon emoji="⚠️" color={colors.systemYellow} />}
          onPress={() => onEdit('diet')}
        />
        <ListRow
          title="Vorlieben"
          value={prefCount ? `${prefCount} gewählt` : 'Alles recht'}
          leading={<ListIcon emoji="😋" color={colors.systemPink} />}
          onPress={() => onEdit('preferences')}
        />
      </ListSection>

      <ListSection header="Einkauf">
        <ListRow
          title="Wochenbudget"
          value={euro(profile.budget)}
          leading={<ListIcon emoji="💶" color={colors.systemGreen} />}
          onPress={() => onEdit('shopping')}
        />
        <ListRow
          title={profile.markets.length > 1 ? 'Supermärkte' : 'Supermarkt'}
          value={marketsLabel(profile.markets)}
          leading={<ListIcon emoji="🛒" color={colors.systemBlue} />}
          onPress={() => onEdit('shopping')}
        />
      </ListSection>

      <ListSection header="Einstellungen">
        <ListRow
          title="Dunkelmodus"
          leading={<ListIcon emoji="🌙" color={colors.systemIndigo} />}
          trailing={<Switch value={dark} onValueChange={setDark} accessibilityLabel="Dunkelmodus" />}
        />
        <ListRow
          title="Einrichtung wiederholen"
          leading={<ListIcon emoji="🔄" color={colors.systemGray} />}
          onPress={() => updateProfile({ onboarded: false })}
        />
      </ListSection>
    </Screen>
  );
}

/** Sheet zum Bearbeiten eines Profilbereichs; Änderungen gelten sofort. */
export function ProfileEditSheet({
  visible,
  field,
  onClose,
}: {
  visible: boolean;
  /** Bleibt beim Schließen gesetzt, damit der Inhalt während der Animation sichtbar bleibt */
  field: ProfileField;
  onClose: () => void;
}) {
  return (
    <Sheet
      visible={visible}
      onClose={onClose}
      title={SHEET_TITLE[field]}
      size="large"
      leftAction={null}
      rightAction={{ title: 'Fertig', bold: true, onPress: onClose }}
    >
      {field === 'targets' ? <TargetFields /> : null}
      {field === 'goal' ? <GoalFields /> : null}
      {field === 'body' ? (
        <>
          <BodyFields withName />
          <ActivityFields />
        </>
      ) : null}
      {field === 'diet' ? (
        <>
          <DietFields />
          <IntoleranceFields />
        </>
      ) : null}
      {field === 'shopping' ? (
        <>
          <BudgetFields />
          <MarketFields />
        </>
      ) : null}
      {field === 'preferences' ? <PreferenceFields /> : null}
    </Sheet>
  );
}
