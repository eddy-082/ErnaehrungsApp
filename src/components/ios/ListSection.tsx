import { Children, Fragment, ReactNode, isValidElement } from 'react';
import { View } from 'react-native';

import { useTheme } from '../../theme';
import { AppText } from './AppText';

type Props = {
  /** Abschnittsüberschrift über der Gruppe */
  header?: string;
  /** Erklärtext unter der Gruppe */
  footer?: string;
  children: ReactNode;
};

/**
 * Gruppe einer iOS-Liste im Stil "Grouped Inset" (wie in den Einstellungen):
 * weiße Karte mit abgerundeten Ecken, Trennlinien zwischen den Zeilen.
 * Kinder sind <ListRow>-Elemente.
 */
export function ListSection({ header, footer, children }: Props) {
  const theme = useTheme();
  const rows = Children.toArray(children).filter(isValidElement);

  return (
    <View style={{ marginTop: theme.spacing.xxl, paddingHorizontal: theme.spacing.l }}>
      {header ? (
        <AppText
          variant="footnote"
          color="secondaryLabel"
          style={{ paddingHorizontal: theme.spacing.l, marginBottom: theme.spacing.s - 2, textTransform: 'uppercase' }}
        >
          {header}
        </AppText>
      ) : null}
      <View
        style={{
          backgroundColor: theme.colors.secondarySystemGroupedBackground,
          borderRadius: theme.radius.medium,
          overflow: 'hidden',
        }}
      >
        {rows.map((row, i) => (
          <Fragment key={row.key ?? i}>
            {row}
            {i < rows.length - 1 ? (
              <View
                style={{
                  height: theme.sizes.separatorWidth,
                  backgroundColor: theme.colors.separator,
                  // Wie in iOS: Trennlinie beginnt erst beim Text, nicht unter dem Icon
                  marginLeft:
                    (row.props as { leading?: unknown }).leading != null
                      ? theme.spacing.l + theme.sizes.listIconSize + theme.spacing.m
                      : theme.spacing.l,
                }}
              />
            ) : null}
          </Fragment>
        ))}
      </View>
      {footer ? (
        <AppText
          variant="footnote"
          color="secondaryLabel"
          style={{ paddingHorizontal: theme.spacing.l, marginTop: theme.spacing.s - 2 }}
        >
          {footer}
        </AppText>
      ) : null}
    </View>
  );
}
