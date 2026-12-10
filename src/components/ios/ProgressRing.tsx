import { ReactNode } from 'react';
import { View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { useTheme } from '../../theme';

type Props = {
  /** 0 = leer, 1 = voll (mehr als 1 bleibt voll) */
  progress: number;
  color: string;
  /** Inhalt in der Mitte, z. B. ein Emoji */
  children?: ReactNode;
  size?: number;
};

/** Fortschrittsring wie die Aktivitätsringe der Apple-Fitness-App. */
export function ProgressRing({ progress, color, children, size }: Props) {
  const theme = useTheme();
  const s = size ?? theme.sizes.ring;
  const stroke = theme.sizes.ringStroke;
  const r = (s - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  const p = Math.min(Math.max(progress, 0), 1);

  return (
    <View style={{ width: s, height: s, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={s} height={s} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
        {/* Hintergrundring: Farbe mit 20 % Deckkraft */}
        <Circle cx={s / 2} cy={s / 2} r={r} stroke={`${color}33`} strokeWidth={stroke} fill="none" />
        {p > 0 ? (
          <Circle
            cx={s / 2}
            cy={s / 2}
            r={r}
            stroke={color}
            strokeWidth={stroke}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={`${circumference * p} ${circumference}`}
          />
        ) : null}
      </Svg>
      {children}
    </View>
  );
}
