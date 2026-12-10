import { View } from 'react-native';

import { useTheme } from '../../theme';

type Props = {
  /** 0 = leer, 1 = voll */
  progress: number;
  /** Standard: Akzentfarbe */
  color?: string;
};

/** Fortschrittsbalken im iOS-Stil (UIProgressView). */
export function ProgressBar({ progress, color }: Props) {
  const theme = useTheme();
  const p = Math.min(Math.max(progress, 0), 1);
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(p * 100) }}
      style={{
        height: theme.sizes.progressBar,
        borderRadius: theme.radius.pill,
        backgroundColor: theme.colors.tertiarySystemFill,
        overflow: 'hidden',
      }}
    >
      <View
        style={{
          width: `${p * 100}%`,
          height: '100%',
          borderRadius: theme.radius.pill,
          backgroundColor: color ?? theme.colors.tint,
        }}
      />
    </View>
  );
}
