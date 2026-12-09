import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { useTheme } from '../../theme';
import { AppText } from './AppText';

type Props = {
  /** Ausgewählte Tage (Uhrzeit egal) */
  selected: Date[];
  onChange: (dates: Date[]) => void;
  /** Frühester wählbarer Tag, Standard: heute */
  minDate?: Date;
  /** Wie viele Monate man nach vorne blättern kann */
  monthsAhead?: number;
};

const WEEKDAYS = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const key = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

/**
 * Monatskalender im Stil des iOS-Datumswählers (UIDatePicker, Stil „inline“),
 * erweitert um Mehrfachauswahl: Tippen wählt einen Tag aus oder ab.
 * Kopf mit Monat und ‹ › zum Blättern, Wochentage Mo–So, Tage als runde 44-pt-Felder.
 * Gehört in eine <ListSection> oder eine eigene Karte.
 */
export function CalendarPicker({ selected, onChange, minDate = new Date(), monthsAhead = 3 }: Props) {
  const theme = useTheme();
  const min = startOfDay(minDate);
  const [month, setMonth] = useState(new Date(min.getFullYear(), min.getMonth(), 1));
  const chosen = new Set(selected.map(key));
  const todayKey = key(new Date());

  const firstMonth = new Date(min.getFullYear(), min.getMonth(), 1);
  const lastMonth = new Date(min.getFullYear(), min.getMonth() + monthsAhead, 1);
  const canBack = month > firstMonth;
  const canForward = month < lastMonth;

  // Raster: leere Felder bis zum ersten Wochentag (Woche beginnt Montag)
  const offset = (month.getDay() + 6) % 7;
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells: (Date | null)[] = [
    ...Array<null>(offset).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1)),
  ];
  while (cells.length % 7) cells.push(null);

  const toggle = (day: Date) => {
    const k = key(day);
    const next = chosen.has(k) ? selected.filter((d) => key(d) !== k) : [...selected, day];
    onChange(next.sort((a, b) => a.getTime() - b.getTime()));
  };

  const shift = (delta: number) => setMonth(new Date(month.getFullYear(), month.getMonth() + delta, 1));

  const chevron = (label: string, symbol: string, enabled: boolean, onPress: () => void) => (
    <Pressable
      onPress={onPress}
      disabled={!enabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => ({
        width: theme.sizes.minTouchTarget,
        height: theme.sizes.minTouchTarget,
        alignItems: 'center',
        justifyContent: 'center',
        opacity: !enabled ? 0.3 : pressed ? 0.5 : 1,
      })}
    >
      <AppText variant="title2" color="tint" weight="600">
        {symbol}
      </AppText>
    </Pressable>
  );

  return (
    <View style={{ paddingHorizontal: theme.spacing.s, paddingBottom: theme.spacing.s }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingLeft: theme.spacing.s }}>
        <AppText variant="headline" style={{ flex: 1 }} accessibilityRole="header">
          {month.toLocaleDateString('de-DE', { month: 'long', year: 'numeric' })}
        </AppText>
        {chevron('Voriger Monat', '‹', canBack, () => shift(-1))}
        {chevron('Nächster Monat', '›', canForward, () => shift(1))}
      </View>

      <View style={{ flexDirection: 'row' }}>
        {WEEKDAYS.map((w) => (
          <AppText
            key={w}
            variant="footnote"
            color="tertiaryLabel"
            weight="600"
            style={{ flex: 1, textAlign: 'center', textTransform: 'uppercase' }}
          >
            {w}
          </AppText>
        ))}
      </View>

      {Array.from({ length: cells.length / 7 }, (_, row) => (
        <View key={row} style={{ flexDirection: 'row' }}>
          {cells.slice(row * 7, row * 7 + 7).map((day, i) => {
            if (!day) return <View key={i} style={{ flex: 1, height: theme.sizes.minTouchTarget }} />;
            const isOn = chosen.has(key(day));
            const disabled = day < min;
            const isToday = key(day) === todayKey;
            return (
              <Pressable
                key={i}
                onPress={() => toggle(day)}
                disabled={disabled}
                accessibilityRole="button"
                accessibilityState={{ selected: isOn, disabled }}
                accessibilityLabel={day.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })}
                style={{ flex: 1, height: theme.sizes.minTouchTarget, alignItems: 'center', justifyContent: 'center' }}
              >
                <View
                  style={{
                    width: theme.sizes.minTouchTarget - theme.spacing.xs,
                    height: theme.sizes.minTouchTarget - theme.spacing.xs,
                    borderRadius: theme.radius.pill,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: isOn ? theme.colors.tint : 'transparent',
                  }}
                >
                  <AppText
                    variant="title3"
                    weight={isOn || isToday ? '600' : undefined}
                    color={disabled ? 'quaternaryLabel' : isToday ? 'tint' : 'label'}
                    style={isOn ? { color: '#FFFFFF' } : undefined}
                  >
                    {day.getDate()}
                  </AppText>
                </View>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}
