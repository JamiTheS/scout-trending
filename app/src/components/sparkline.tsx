import Svg, { Path } from 'react-native-svg';

import { usePalette } from '@/theme';

/** Courbe des étoiles (valeurs cumulées, une par jour). */
export function Sparkline({ values, width, height = 90 }: { values: number[]; width: number; height?: number }) {
  const p = usePalette();
  if (values.length < 2 || width <= 0) return null;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = Math.max(1, max - min);
  const pts = values.map((v, i) => [(i / (values.length - 1)) * width, height - 6 - ((v - min) / span) * (height - 12)]);
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    const cx = (x0 + x1) / 2;
    d += ` C${cx} ${y0} ${cx} ${y1} ${x1} ${y1}`;
  }
  return (
    <Svg width={width} height={height} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Path d={`${d} L${width} ${height} L0 ${height} Z`} fill={p.mint} />
      <Path d={d} fill="none" stroke={p.up} strokeWidth={3} strokeLinecap="round" />
    </Svg>
  );
}
