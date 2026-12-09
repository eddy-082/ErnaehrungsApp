import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '../../theme';
import { AppText } from './AppText';
import { Symbol, SymbolName } from './Symbol';

export type TabItem<K extends string> = {
  key: K;
  /** Kurze Beschriftung unter dem Symbol (ein Wort) */
  title: string;
  symbol: SymbolName;
};

type Props<K extends string> = {
  tabs: TabItem<K>[];
  selected: K;
  onSelect: (key: K) => void;
};

/**
 * Tab Bar im iOS-Stil: Leiste unten mit Symbol + Beschriftung je Bereich.
 * Aktiver Tab in der Akzentfarbe mit gefülltem Symbol, die anderen grau.
 * 49 pt hoch plus Abstand zum Home-Indikator (Safe Area).
 */
export function TabBar<K extends string>({ tabs, selected, onSelect }: Props<K>) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      accessibilityRole="tablist"
      style={{
        flexDirection: 'row',
        backgroundColor: theme.colors.barBackground,
        borderTopWidth: theme.sizes.separatorWidth,
        borderTopColor: theme.colors.barBorder,
        paddingBottom: insets.bottom,
        paddingHorizontal: theme.spacing.xs,
      }}
    >
      {tabs.map((tab) => {
        const active = tab.key === selected;
        const color = active ? theme.colors.tint : theme.colors.tabBarInactive;
        return (
          <Pressable
            key={tab.key}
            onPress={() => onSelect(tab.key)}
            accessibilityRole="tab"
            accessibilityLabel={tab.title}
            accessibilityState={{ selected: active }}
            style={{
              flex: 1,
              height: theme.sizes.tabBarHeight,
              minWidth: theme.sizes.minTouchTarget,
              alignItems: 'center',
              justifyContent: 'center',
              paddingTop: theme.spacing.xxs,
            }}
          >
            <Symbol
              name={tab.symbol}
              size={theme.sizes.tabBarIconSize}
              color={color}
              filled={active}
              knockoutColor={theme.colors.systemBackground}
            />
            <AppText variant="tabBarLabel" style={{ color, marginTop: 1 }} numberOfLines={1}>
              {tab.title}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}
