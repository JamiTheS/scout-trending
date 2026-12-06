import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, withSpring } from 'react-native-reanimated';

import { radius, usePalette } from '@/theme';

type Props<T extends string> = { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void };

/** Sélecteur de période en pilule, avec un curseur qui glisse en ressort. */
export function Segmented<T extends string>({ options, value, onChange }: Props<T>) {
  const p = usePalette();
  const [w, setW] = useState(0);
  const idx = Math.max(0, options.findIndex((o) => o.value === value));
  const seg = w / options.length;
  const thumb = useAnimatedStyle(() => ({ transform: [{ translateX: withSpring(idx * seg, { damping: 18, stiffness: 220 }) }] }), [idx, seg]);

  return (
    <View
      accessibilityRole="tablist"
      onLayout={(e) => setW(e.nativeEvent.layout.width - 6)}
      style={[styles.track, { backgroundColor: p.line }]}>
      {w > 0 && <Animated.View style={[styles.thumb, { width: seg, backgroundColor: p.surface }, thumb]} />}
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            onPress={() => {
              if (!on) {
                Haptics.selectionAsync();
                onChange(o.value);
              }
            }}
            style={styles.item}>
            <Text style={[styles.label, { color: p.ink, fontWeight: on ? '700' : '500' }]} numberOfLines={1}>
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: { flexDirection: 'row', padding: 3, borderRadius: radius.pill },
  thumb: { position: 'absolute', top: 3, bottom: 3, left: 3, borderRadius: radius.pill },
  item: { flex: 1, minHeight: 38, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 15 },
});
