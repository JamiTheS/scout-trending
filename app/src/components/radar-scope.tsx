import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, LinearGradient, Path, Stop } from 'react-native-svg';

import { usePalette } from '@/theme';

/** Position stable d'un point sur le radar à partir de l'identifiant du repo. */
function polar(id: string, i: number, size: number) {
  let h = 0;
  for (let k = 0; k < id.length; k++) h = (h * 33 + id.charCodeAt(k)) | 0;
  const angle = ((Math.abs(h) % 360) * Math.PI) / 180;
  const r = (size / 2) * (0.28 + 0.14 * (i % 4));
  return { x: size / 2 + r * Math.cos(angle), y: size / 2 + r * Math.sin(angle) };
}

function Blip({ x, y, delay, color }: { x: number; y: number; delay: number; color: string }) {
  const v = useSharedValue(0);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (!reduce) v.set(withDelay(delay, withRepeat(withTiming(1, { duration: 2000, easing: Easing.out(Easing.quad) }), -1)));
  }, [delay, reduce, v]);
  const halo = useAnimatedStyle(() => ({ opacity: 0.5 * (1 - v.get()), transform: [{ scale: 1 + v.get() * 2.4 }] }));
  return (
    <View style={[styles.blip, { left: x - 6, top: y - 6 }]}>
      <Animated.View style={[StyleSheet.absoluteFill, styles.dot, { backgroundColor: color }, halo]} />
      <View style={[StyleSheet.absoluteFill, styles.dot, { backgroundColor: color }]} />
    </View>
  );
}

export function RadarScope({ ids, size }: { ids: string[]; size: number }) {
  const p = usePalette();
  const turn = useSharedValue(0);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (!reduce) turn.set(withRepeat(withTiming(1, { duration: 4000, easing: Easing.linear }), -1));
  }, [reduce, turn]);
  const sweep = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.get() * 360}deg` }] }));
  const c = size / 2;
  const wedge = `M${c} ${c} L${c} 0 A${c} ${c} 0 0 1 ${c + c * Math.sin(Math.PI / 3)} ${c - c * Math.cos(Math.PI / 3)} Z`;

  return (
    <View style={{ width: size, height: size }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width={size} height={size}>
        <Circle cx={c} cy={c} r={c} fill={p.mint} />
        <Circle cx={c} cy={c} r={c * 0.66} fill="none" stroke={p.surface} strokeWidth={1.5} opacity={0.9} />
        <Circle cx={c} cy={c} r={c * 0.33} fill="none" stroke={p.surface} strokeWidth={1.5} opacity={0.9} />
      </Svg>
      <Animated.View style={[StyleSheet.absoluteFill, sweep]}>
        <Svg width={size} height={size}>
          <Defs>
            <LinearGradient id="g" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor={p.up} stopOpacity={0.32} />
              <Stop offset="1" stopColor={p.up} stopOpacity={0} />
            </LinearGradient>
          </Defs>
          <Path d={wedge} fill="url(#g)" />
        </Svg>
      </Animated.View>
      {ids.map((id, i) => {
        const { x, y } = polar(id, i, size);
        return <Blip key={id} x={x} y={y} delay={i * 450} color={p.up} />;
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  blip: { position: 'absolute', width: 12, height: 12 },
  dot: { borderRadius: 6 },
});
