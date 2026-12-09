import Svg, { Circle, Path, Rect } from 'react-native-svg';

export type SymbolName = 'house' | 'cart' | 'calendar' | 'book' | 'person' | 'plus';

type Props = {
  name: SymbolName;
  /** Größe in pt (quadratisch) */
  size: number;
  color: string;
  /** Gefüllte Variante, wie bei SF Symbols ".fill" (z. B. für den aktiven Tab) */
  filled?: boolean;
  /** Farbe für Aussparungen in gefüllten Symbolen (meist der Hintergrund) */
  knockoutColor?: string;
};

/**
 * Einfache Symbole im Stil von SF Symbols (Linienstärke wie "Regular",
 * abgerundete Ecken). Gezeichnet auf einem 24er-Raster.
 */
export function Symbol({ name, size, color, filled, knockoutColor = 'transparent' }: Props) {
  const stroke = { stroke: color, strokeWidth: 1.7, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {name === 'house' &&
        (filled ? (
          <Path d="M12 3.6 L20.6 11.1 H18.6 V20.2 H14 V14.8 H10 V20.2 H5.4 V11.1 H3.4 Z" fill={color} {...stroke} />
        ) : (
          <>
            <Path d="M3.4 11.1 L12 3.6 L20.6 11.1" {...stroke} />
            <Path d="M5.6 9.4 V20.2 H10 V14.8 H14 V20.2 H18.4 V9.4" {...stroke} />
          </>
        ))}

      {name === 'cart' && (
        <>
          {filled ? <Path d="M6.1 7.2 H20.6 L18.4 15.2 H7.9 Z" fill={color} {...stroke} /> : null}
          <Path d="M2.6 4 H5.1 L7.9 15.2 H18.4 L20.6 7.2 H6.1" {...stroke} />
          <Circle cx={9.2} cy={19.3} r={1.6} fill={color} />
          <Circle cx={17} cy={19.3} r={1.6} fill={color} />
        </>
      )}

      {name === 'calendar' && (
        <>
          {filled ? (
            <>
              <Rect x={3.4} y={5} width={17.2} height={15.6} rx={3.2} fill={color} {...stroke} />
              {[8, 12, 16].map((x) =>
                [13.2, 17].map((y) => <Circle key={`${x}-${y}`} cx={x} cy={y} r={1.1} fill={knockoutColor} />),
              )}
            </>
          ) : (
            <>
              <Rect x={3.4} y={5} width={17.2} height={15.6} rx={3.2} {...stroke} />
              <Path d="M3.4 9.6 H20.6" {...stroke} />
              {[8, 12, 16].map((x) =>
                [13.2, 17].map((y) => <Circle key={`${x}-${y}`} cx={x} cy={y} r={1} fill={color} />),
              )}
            </>
          )}
          <Path d="M8 3 V6.4 M16 3 V6.4" {...stroke} />
        </>
      )}

      {name === 'book' && (
        <>
          <Path
            d="M11.2 6.3 C9.2 5 6.6 4.6 3.4 5 V18.6 C6.6 18.2 9.2 18.6 11.2 19.8 Z"
            fill={filled ? color : 'none'}
            {...stroke}
          />
          <Path
            d="M12.8 6.3 C14.8 5 17.4 4.6 20.6 5 V18.6 C17.4 18.2 14.8 18.6 12.8 19.8 Z"
            fill={filled ? color : 'none'}
            {...stroke}
          />
        </>
      )}
      {name === 'person' && (
        <>
          <Circle cx={12} cy={8} r={3.9} fill={filled ? color : 'none'} {...stroke} />
          <Path
            d="M4.6 20.2 C4.6 16.4 7.9 14.2 12 14.2 C16.1 14.2 19.4 16.4 19.4 20.2 Z"
            fill={filled ? color : 'none'}
            {...stroke}
          />
        </>
      )}

      {name === 'plus' && <Path d="M12 5 V19 M5 12 H19" {...stroke} strokeWidth={2.2} />}
    </Svg>
  );
}
