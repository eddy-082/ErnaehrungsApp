import { View } from 'react-native';

import { useTheme } from '../../theme';

type Props = { count: number; current: number };

/** Seitenpunkte im iOS-Stil (UIPageControl): zeigt, auf welcher Seite man ist. */
export function PageDots({ count, current }: Props) {
  const theme = useTheme();
  const dot = theme.sizes.pageDot;
  return (
    <View
      accessibilityLabel={`Schritt ${current + 1} von ${count}`}
      style={{ flexDirection: 'row', gap: theme.spacing.s, alignItems: 'center', justifyContent: 'center' }}
    >
      {Array.from({ length: count }, (_, i) => (
        <View
          key={i}
          style={{
            width: dot,
            height: dot,
            borderRadius: theme.radius.pill,
            backgroundColor: i === current ? theme.colors.label : theme.colors.quaternaryLabel,
          }}
        />
      ))}
    </View>
  );
}
