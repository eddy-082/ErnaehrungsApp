import { Pressable, View } from 'react-native';

import { useTheme } from '../../theme';
import { AppText } from './AppText';

type Props = {
  options: string[];
  selected: string[];
  onChange: (selected: string[]) => void;
};

/**
 * Mehrfachauswahl als Kapseln (wie die Auswahl-Tokens in iOS-Apps, z. B. Filter in Fotos):
 * nicht gewählt = graue Kapsel, gewählt = Akzentfarbe mit Häkchen.
 * Zeilenumbruch automatisch, jede Kapsel mind. 44 pt hoch antippbar.
 */
export function ChipGroup({ options, selected, onChange }: Props) {
  const theme = useTheme();

  const toggle = (option: string) =>
    onChange(selected.includes(option) ? selected.filter((s) => s !== option) : [...selected, option]);

  return (
    <View
      style={{
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: theme.spacing.s,
        paddingHorizontal: theme.spacing.l,
        paddingVertical: theme.spacing.m,
      }}
    >
      {options.map((option) => {
        const on = selected.includes(option);
        return (
          <Pressable
            key={option}
            onPress={() => toggle(option)}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: on }}
            hitSlop={(theme.sizes.minTouchTarget - theme.sizes.chipHeight) / 2}
            style={({ pressed }) => ({
              height: theme.sizes.chipHeight,
              paddingHorizontal: theme.spacing.m,
              borderRadius: theme.radius.pill,
              flexDirection: 'row',
              alignItems: 'center',
              gap: theme.spacing.xs,
              backgroundColor: on ? theme.colors.tint : theme.colors.tertiarySystemFill,
              opacity: pressed ? 0.6 : 1,
            })}
          >
            {on ? (
              <AppText variant="subheadline" weight="600" style={{ color: '#FFFFFF' }}>
                ✓
              </AppText>
            ) : null}
            <AppText variant="subheadline" weight={on ? '600' : undefined} style={on ? { color: '#FFFFFF' } : undefined}>
              {option}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}
