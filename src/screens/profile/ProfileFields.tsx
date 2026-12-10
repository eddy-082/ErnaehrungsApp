// Eingabe-Abschnitte für das Profil. Werden im Onboarding und beim Bearbeiten im Profil verwendet,
// damit beides gleich aussieht. Änderungen werden sofort gespeichert (wie in den iOS-Einstellungen).
import { useState } from 'react';
import { View } from 'react-native';

import {
  AppText,
  ChipGroup,
  ListIcon,
  ListRow,
  ListSection,
  SegmentedControl,
  Switch,
  TextField,
} from '../../components/ios';
import {
  ACTIVITIES,
  Activity,
  DIETS,
  Diet,
  GOALS,
  Goal,
  INTOLERANCES,
  Intolerance,
  MARKETS,
  Market,
  PREFERENCE_OPTIONS,
  PREFERENCE_TITLES,
  PreferenceGroup,
  Profile,
  Sex,
  Targets,
  calculateTargets,
  targetsOf,
} from '../../data';
import { useProfile } from '../../state/profile';
import { useTheme } from '../../theme';
import { parseAmount } from '../../utils/format';

/** Emoji je Makronährstoff, überall in der App gleich */
export const MACRO_EMOJI = { kcal: '🔥', protein: '🥩', carbs: '🍞', fat: '🥑' } as const;

/** Zeile mit Zahleneingabe rechts, z. B. „Gewicht   70 kg“ */
function NumberRow({
  title,
  emoji,
  color,
  value,
  unit,
  onChange,
}: {
  title: string;
  emoji?: string;
  color?: string;
  value: number;
  unit: string;
  onChange: (n: number) => void;
}) {
  const theme = useTheme();
  const [text, setText] = useState(value ? String(value).replace('.', ',') : '');
  return (
    <ListRow
      title={title}
      leading={emoji && color ? <ListIcon emoji={emoji} color={color} /> : undefined}
      trailing={
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.xs }}>
          <TextField
            alignRight
            value={text}
            onChangeText={(t) => {
              setText(t);
              const n = parseAmount(t);
              if (n > 0) onChange(n);
            }}
            placeholder="0"
            keyboardType="decimal-pad"
            accessibilityLabel={`${title} in ${unit}`}
          />
          <AppText color="secondaryLabel">{unit}</AppText>
        </View>
      }
    />
  );
}

/** Auswahlliste mit Emoji und Häkchen (genau eine Option) */
function ChoiceSection<K extends string>({
  header,
  footer,
  options,
  selected,
  onSelect,
  color,
}: {
  header?: string;
  footer?: string;
  options: Record<K, { emoji: string; title: string; subtitle?: string }>;
  selected: K;
  onSelect: (key: K) => void;
  color: string;
}) {
  return (
    <ListSection header={header} footer={footer}>
      {(Object.keys(options) as K[]).map((key) => (
        <ListRow
          key={key}
          title={options[key].title}
          subtitle={options[key].subtitle}
          leading={<ListIcon emoji={options[key].emoji} color={color} />}
          checked={key === selected}
          onPress={() => onSelect(key)}
        />
      ))}
    </ListSection>
  );
}

export function GoalFields() {
  const { profile, updateProfile } = useProfile();
  const { colors } = useTheme();
  return (
    <ChoiceSection
      header="Dein Ziel"
      footer="Danach richten sich Kalorien und Eiweiß in deinem Plan."
      options={GOALS}
      selected={profile.goal}
      onSelect={(goal: Goal) => updateProfile({ goal })}
      color={colors.systemOrange}
    />
  );
}

export function BodyFields({ withName }: { withName?: boolean }) {
  const { profile, updateProfile } = useProfile();
  const theme = useTheme();
  const { colors } = theme;
  return (
    <>
      {withName ? (
        <ListSection header="Name" footer="Optional. So begrüßt dich die App.">
          <ListRow
            title="Name"
            leading={<ListIcon emoji="👋" color={colors.systemYellow} />}
            trailing={
              <TextField
                alignRight
                value={profile.name}
                onChangeText={(name) => updateProfile({ name })}
                placeholder="Vorname"
                accessibilityLabel="Name"
                style={{ width: theme.sizes.minTouchTarget * 4 }}
              />
            }
          />
        </ListSection>
      ) : null}
      <ListSection header="Körper" footer="Nur für die Berechnung deines Kalorienbedarfs. Bleibt auf deinem Gerät.">
        <View style={{ padding: theme.spacing.l, paddingBottom: theme.spacing.m }}>
          <SegmentedControl<Sex>
            options={[
              { value: 'female', label: 'Weiblich' },
              { value: 'male', label: 'Männlich' },
            ]}
            selected={profile.sex}
            onChange={(sex) => updateProfile({ sex })}
          />
        </View>
        <NumberRow
          title="Alter"
          emoji="🎂"
          color={colors.systemPink}
          value={profile.age}
          unit="Jahre"
          onChange={(age) => updateProfile({ age })}
        />
        <NumberRow
          title="Größe"
          emoji="📏"
          color={colors.systemBlue}
          value={profile.height}
          unit="cm"
          onChange={(height) => updateProfile({ height })}
        />
        <NumberRow
          title="Gewicht"
          emoji="⚖️"
          color={colors.systemTeal}
          value={profile.weight}
          unit="kg"
          onChange={(weight) => updateProfile({ weight })}
        />
      </ListSection>
    </>
  );
}

export function ActivityFields() {
  const { profile, updateProfile } = useProfile();
  const { colors } = useTheme();
  return (
    <ChoiceSection
      header="Wie aktiv bist du?"
      options={ACTIVITIES}
      selected={profile.activity}
      onSelect={(activity: Activity) => updateProfile({ activity })}
      color={colors.systemGreen}
    />
  );
}

export function DietFields() {
  const { profile, updateProfile } = useProfile();
  const { colors } = useTheme();
  return (
    <ChoiceSection
      header="Ernährungsform"
      options={DIETS}
      selected={profile.diet}
      onSelect={(diet: Diet) => updateProfile({ diet })}
      color={colors.systemGreen}
    />
  );
}

export function IntoleranceFields() {
  const { profile, updateProfile } = useProfile();
  const keys = Object.keys(INTOLERANCES) as Intolerance[];
  const label = (k: Intolerance) => `${INTOLERANCES[k].emoji} ${INTOLERANCES[k].title}`;
  return (
    <ListSection header="Unverträglichkeiten" footer="Rezepte mit diesen Zutaten schlägt die App nicht mehr vor.">
      <ChipGroup
        options={keys.map(label)}
        selected={profile.intolerances.map(label)}
        onChange={(list) => updateProfile({ intolerances: keys.filter((k) => list.includes(label(k))) })}
      />
    </ListSection>
  );
}

export function BudgetFields() {
  const { profile, updateProfile } = useProfile();
  const { colors } = useTheme();
  return (
    <ListSection
      header="Budget"
      footer={`Etwa ${Math.round(profile.budget / 7)} € pro Tag. Gilt als Vorschlag beim Planen.`}
    >
      <NumberRow
        title="Pro Woche"
        emoji="💶"
        color={colors.systemGreen}
        value={profile.budget}
        unit="€"
        onChange={(budget) => updateProfile({ budget })}
      />
    </ListSection>
  );
}

export function MarketFields() {
  const { profile, updateProfile } = useProfile();
  const { colors } = useTheme();
  const toggle = (m: Market) => {
    const on = profile.markets.includes(m);
    // Mindestens ein Supermarkt bleibt gewählt
    if (on && profile.markets.length === 1) return;
    const markets = (Object.keys(MARKETS) as Market[]).filter((k) => (k === m ? !on : profile.markets.includes(k)));
    updateProfile({ markets });
  };
  return (
    <ListSection
      header="Supermärkte"
      footer="Wähle alle, in denen du einkaufst. Die Preise sind vorerst Richtpreise auf Aldi- und Lidl-Niveau."
    >
      {(Object.keys(MARKETS) as Market[]).map((m) => (
        <ListRow
          key={m}
          title={MARKETS[m].title}
          leading={<ListIcon emoji={MARKETS[m].emoji} color={colors.systemBlue} />}
          checked={profile.markets.includes(m)}
          onPress={() => toggle(m)}
        />
      ))}
    </ListSection>
  );
}

const PREFERENCE_EMOJI: Record<PreferenceGroup, string> = { carbs: '🍚', protein: '🍳', veggies: '🥦' };

export function PreferenceFields() {
  const { profile, updateProfile } = useProfile();
  const groups = Object.keys(PREFERENCE_OPTIONS) as PreferenceGroup[];
  return (
    <>
      {groups.map((group, i) => (
        <ListSection
          key={group}
          header={`${PREFERENCE_EMOJI[group]} ${PREFERENCE_TITLES[group]}`}
          footer={
            i === groups.length - 1
              ? 'Nichts gewählt heißt: alles ist recht. Du kannst das beim Planen jederzeit ändern.'
              : undefined
          }
        >
          <ChipGroup
            options={Object.keys(PREFERENCE_OPTIONS[group])}
            selected={profile.preferences[group]}
            onChange={(list) => updateProfile({ preferences: { ...profile.preferences, [group]: list } })}
          />
        </ListSection>
      ))}
    </>
  );
}

const TARGET_ROWS: { key: keyof Targets; title: string; unit: string }[] = [
  { key: 'kcal', title: 'Kalorien', unit: 'kcal' },
  { key: 'protein', title: 'Eiweiß', unit: 'g' },
  { key: 'carbs', title: 'Kohlenhydrate', unit: 'g' },
  { key: 'fat', title: 'Fett', unit: 'g' },
];

export function targetColor(key: keyof Targets, colors: ReturnType<typeof useTheme>['colors']): string {
  return { kcal: colors.systemRed, protein: colors.systemPink, carbs: colors.systemOrange, fat: colors.systemGreen }[
    key
  ];
}

/** Tagesziele: automatisch berechnet oder eigene Werte */
export function TargetFields() {
  const { profile, updateProfile } = useProfile();
  const { colors } = useTheme();
  const auto = profile.customTargets === null;
  const targets = targetsOf(profile);
  return (
    <>
      <ListSection
        footer={
          auto
            ? 'Berechnet aus Ziel, Körperdaten und Aktivität. Ändern sich diese, passen sich die Ziele an.'
            : 'Deine eigenen Werte. Schalte „Automatisch“ ein, um sie wieder berechnen zu lassen.'
        }
      >
        <ListRow
          title="Automatisch"
          leading={<ListIcon emoji="✨" color={colors.systemPurple} />}
          trailing={
            <Switch
              value={auto}
              onValueChange={(on) => updateProfile({ customTargets: on ? null : calculateTargets(profile) })}
              accessibilityLabel="Automatisch berechnen"
            />
          }
        />
      </ListSection>
      <ListSection header="Pro Tag">
        {TARGET_ROWS.map(({ key, title, unit }) =>
          auto ? (
            <ListRow
              key={key}
              title={title}
              leading={<ListIcon emoji={MACRO_EMOJI[key]} color={targetColor(key, colors)} />}
              value={`${targets[key].toLocaleString('de-DE')} ${unit}`}
            />
          ) : (
            <NumberRow
              key={key}
              title={title}
              emoji={MACRO_EMOJI[key]}
              color={targetColor(key, colors)}
              value={targets[key]}
              unit={unit}
              onChange={(n) => updateProfile({ customTargets: { ...targets, [key]: Math.round(n) } })}
            />
          ),
        )}
      </ListSection>
    </>
  );
}

export type { Profile };
