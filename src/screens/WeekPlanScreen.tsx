import { ListRow, ListSection, Screen } from '../components/ios';

const DAYS = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];

/** Wochenplan für die anstehende Woche (vorerst Platzhalter). */
export function WeekPlanScreen() {
  return (
    <Screen title="Wochenplan">
      <ListSection header="Diese Woche" footer="Bald erstellt die App hier Essensideen passend zu deiner Ernährung und deinem Budget.">
        {DAYS.map((day) => (
          <ListRow key={day} title={day} value="Nicht geplant" />
        ))}
      </ListSection>
    </Screen>
  );
}
