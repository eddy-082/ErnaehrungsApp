import { ListRow, ListSection, Screen } from '../components/ios';
import { usePlan } from '../state/plan';
import { euro, isSameDay } from '../utils/format';

/** Übersicht: Infos zum heutigen Tag. */
export function HomeScreen() {
  const { plan } = usePlan();
  const now = new Date();
  const today = now.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });
  const dishes = plan?.find((d) => isSameDay(d.date, now))?.dishes ?? [];
  const cost = dishes.reduce((s, d) => s + d.price, 0);

  return (
    <Screen title="Übersicht" overline={today}>
      <ListSection
        header="Mahlzeiten"
        footer={
          dishes.length
            ? undefined
            : 'Du entscheidest selbst, wie oft du am Tag isst. Sobald du deinen Einkauf geplant hast, siehst du hier die Gerichte von heute.'
        }
      >
        {dishes.length ? (
          dishes.map((d) => <ListRow key={d.id} title={d.name} subtitle={`${d.minutes} Min.`} />)
        ) : (
          <ListRow title="Noch keine Mahlzeiten geplant" subtitle="Tippe auf + und „Einkauf planen“" />
        )}
      </ListSection>

      <ListSection header="Tagesziel">
        <ListRow title="Kalorien" value="–" />
        <ListRow title="Eiweiß" value="–" />
        <ListRow title="Kosten heute" value={dishes.length ? euro(cost) : '–'} />
      </ListSection>
    </Screen>
  );
}
