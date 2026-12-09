import { TextInput, TextInputProps } from 'react-native';

import { useTheme } from '../../theme';

type Props = TextInputProps & {
  /** Rechtsbündig, wie Werte in iOS-Listenzeilen */
  alignRight?: boolean;
};

/** Eingabefeld im iOS-Stil, ohne Rahmen – gedacht für eine <ListRow>. */
export function TextField({ alignRight, style, ...rest }: Props) {
  const theme = useTheme();
  return (
    <TextInput
      placeholderTextColor={theme.colors.placeholderText}
      selectionColor={theme.colors.tint}
      style={[
        theme.typography.body,
        {
          color: theme.colors.label,
          minHeight: theme.sizes.minTouchTarget,
          // Feste Breite, damit der Zeilentitel daneben nicht umbricht
          width: alignRight ? theme.sizes.minTouchTarget * 3 : undefined,
          textAlign: alignRight ? 'right' : 'left',
          // Im Browser keinen blauen Fokus-Rahmen zeigen
          outlineWidth: 0,
        },
        style,
      ]}
      {...rest}
    />
  );
}
