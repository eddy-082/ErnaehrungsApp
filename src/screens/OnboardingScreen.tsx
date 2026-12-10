import { useState } from 'react';
import { View } from 'react-native';

import {
  AppText,
  Button,
  EmojiHero,
  ListIcon,
  ListRow,
  ListSection,
  ProgressRing,
  SetupScreen,
} from '../components/ios';
import { DIETS, GOALS, marketsLabel, Targets, targetsOf } from '../data';
import { useProfile } from '../state/profile';
import { useTheme } from '../theme';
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
  targetColor,
} from './profile/ProfileFields';

const STEPS = ['welcome', 'goal', 'body', 'diet', 'budget', 'preferences', 'done'] as const;
type Step = (typeof STEPS)[number];

/** Die Seiten zwischen Willkommen und Fertig bekommen Seitenpunkte */
const DOT_STEPS = STEPS.length - 2;

/**
 * Einrichtung beim ersten Start: Ziel, Körperdaten, Ernährung, Budget und Vorlieben.
 * Alles landet sofort im Profil und lässt sich dort später ändern.
 */
export function OnboardingScreen() {
  const theme = useTheme();
  const { colors } = theme;
  const { profile, updateProfile } = useProfile();
  const [index, setIndex] = useState(0);
  const step: Step = STEPS[index];
  const next = () => setIndex((i) => Math.min(i + 1, STEPS.length - 1));
  const back = index > 0 ? () => setIndex((i) => i - 1) : undefined;
  const dots = index > 0 && index <= DOT_STEPS ? { current: index - 1, count: DOT_STEPS } : undefined;
  const finish = () => updateProfile({ onboarded: true });

  if (step === 'welcome') {
    const features = [
      {
        emoji: '🗓️',
        color: colors.systemBlue,
        title: 'Wochenplan',
        text: 'Gerichte für deine Woche, passend zu deinem Ziel',
      },
      {
        emoji: '🛒',
        color: colors.systemGreen,
        title: 'Einkaufsliste',
        text: 'Automatisch für deine Supermärkte zusammengestellt',
      },
      { emoji: '💶', color: colors.systemOrange, title: 'Budget', text: 'Du legst fest, was die Woche kosten darf' },
    ];
    return (
      <SetupScreen footer={<Button title="Los geht's" onPress={next} />}>
        <EmojiHero
          emoji="🥗"
          color={colors.systemGreen}
          title="Willkommen beim Ernährungsplaner"
          subtitle="In einer Minute richten wir alles für dich ein."
        />
        <ListSection>
          {features.map((f) => (
            <ListRow
              key={f.title}
              title={f.title}
              subtitle={f.text}
              leading={<ListIcon emoji={f.emoji} color={f.color} />}
            />
          ))}
        </ListSection>
      </SetupScreen>
    );
  }

  if (step === 'goal') {
    return (
      <SetupScreen onBack={back} step={dots} footer={<Button title="Weiter" onPress={next} />}>
        <EmojiHero
          emoji="🎯"
          color={colors.systemOrange}
          title="Was ist dein Ziel?"
          subtitle="Du kannst es jederzeit im Profil ändern."
        />
        <GoalFields />
      </SetupScreen>
    );
  }

  if (step === 'body') {
    return (
      <SetupScreen onBack={back} step={dots} footer={<Button title="Weiter" onPress={next} />}>
        <EmojiHero
          emoji="🧍"
          color={colors.systemTeal}
          title="Ein paar Angaben zu dir"
          subtitle="Damit berechnen wir, wie viel Energie du am Tag brauchst."
        />
        <BodyFields withName />
        <ActivityFields />
      </SetupScreen>
    );
  }

  if (step === 'diet') {
    return (
      <SetupScreen onBack={back} step={dots} footer={<Button title="Weiter" onPress={next} />}>
        <EmojiHero
          emoji="🥦"
          color={colors.systemGreen}
          title="Wie isst du?"
          subtitle="Wir schlagen nur Rezepte vor, die dazu passen."
        />
        <DietFields />
        <IntoleranceFields />
      </SetupScreen>
    );
  }

  if (step === 'budget') {
    return (
      <SetupScreen onBack={back} step={dots} footer={<Button title="Weiter" onPress={next} />}>
        <EmojiHero
          emoji="💶"
          color={colors.systemGreen}
          title="Budget und Supermärkte"
          subtitle="Wie viel darf dein Essen pro Woche kosten, und wo kaufst du ein? Du kannst mehrere Supermärkte wählen."
        />
        <BudgetFields />
        <MarketFields />
      </SetupScreen>
    );
  }

  if (step === 'preferences') {
    return (
      <SetupScreen
        onBack={back}
        step={dots}
        rightAction={{ title: 'Überspringen', onPress: next }}
        footer={<Button title="Weiter" onPress={next} />}
      >
        <EmojiHero
          emoji="😋"
          color={colors.systemPink}
          title="Worauf hast du Lust?"
          subtitle="Wähle, was du gerne isst. Das kommt dann öfter auf den Plan."
        />
        <PreferenceFields />
      </SetupScreen>
    );
  }

  // Fertig: Zusammenfassung mit den berechneten Tageszielen
  const targets = targetsOf(profile);
  const rings: { key: keyof Targets; label: string; unit: string }[] = [
    { key: 'kcal', label: 'Kalorien', unit: 'kcal' },
    { key: 'protein', label: 'Eiweiß', unit: 'g' },
    { key: 'carbs', label: 'Kohlenh.', unit: 'g' },
    { key: 'fat', label: 'Fett', unit: 'g' },
  ];
  return (
    <SetupScreen onBack={back} footer={<Button title="Zum Ernährungsplaner" onPress={finish} />}>
      <EmojiHero
        emoji="🎉"
        color={colors.systemYellow}
        title={profile.name ? `Alles bereit, ${profile.name}!` : 'Alles bereit!'}
        subtitle="Das sind deine Tagesziele. Im Profil kannst du sie jederzeit anpassen."
      />
      <ListSection header="Deine Tagesziele">
        <View style={{ flexDirection: 'row', justifyContent: 'space-around', paddingVertical: theme.spacing.l }}>
          {rings.map((r) => (
            <View key={r.key} style={{ alignItems: 'center', gap: theme.spacing.xs }}>
              <ProgressRing progress={1} color={targetColor(r.key, colors)}>
                <AppText variant="title3">{MACRO_EMOJI[r.key]}</AppText>
              </ProgressRing>
              <AppText variant="subheadline" weight="600">
                {targets[r.key].toLocaleString('de-DE')} {r.unit}
              </AppText>
              <AppText variant="caption1" color="secondaryLabel">
                {r.label}
              </AppText>
            </View>
          ))}
        </View>
      </ListSection>
      <ListSection header="Deine Angaben">
        <ListRow
          title="Ziel"
          value={GOALS[profile.goal].title}
          leading={<ListIcon emoji={GOALS[profile.goal].emoji} color={colors.systemOrange} />}
        />
        <ListRow
          title="Ernährung"
          value={DIETS[profile.diet].title}
          leading={<ListIcon emoji={DIETS[profile.diet].emoji} color={colors.systemGreen} />}
        />
        <ListRow
          title="Budget pro Woche"
          value={euro(profile.budget)}
          leading={<ListIcon emoji="💶" color={colors.systemGreen} />}
        />
        <ListRow
          title={profile.markets.length > 1 ? 'Supermärkte' : 'Supermarkt'}
          value={marketsLabel(profile.markets)}
          leading={<ListIcon emoji="🛒" color={colors.systemBlue} />}
        />
      </ListSection>
    </SetupScreen>
  );
}
