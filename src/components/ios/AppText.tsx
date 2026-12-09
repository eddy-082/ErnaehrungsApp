import { Text, TextProps } from 'react-native';

import { ColorTokens, TypographyVariant, useTheme } from '../../theme';

type Props = TextProps & {
  /** iOS-Textstil, Standard: body */
  variant?: TypographyVariant;
  /** Farbe aus den iOS-Systemfarben, Standard: label */
  color?: keyof ColorTokens;
  /** Schriftgewicht überschreiben, z. B. für "body semibold" */
  weight?: '400' | '500' | '600' | '700';
};

/** Text im iOS-Stil. Statt <Text> immer diesen Baustein verwenden. */
export function AppText({ variant = 'body', color = 'label', weight, style, ...rest }: Props) {
  const theme = useTheme();
  return (
    <Text
      style={[theme.typography[variant], { color: theme.colors[color] }, weight && { fontWeight: weight }, style]}
      {...rest}
    />
  );
}
