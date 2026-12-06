import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { t } from '@/i18n';
import { type, usePalette } from '@/theme';

/** Grand titre arrondi + accès aux réglages. */
export function ScreenHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  const p = usePalette();
  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <Text style={[type.largeTitle, { color: p.ink }]} accessibilityRole="header">
          {title}
        </Text>
        <Pressable
          onPress={() => router.push('/settings')}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={t.settings}
          style={[styles.gear, { backgroundColor: p.surface }]}>
          <SymbolView
            name="gearshape"
            size={20}
            tintColor={p.ink}
            fallback={
              <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
                <Path
                  d="M10.3 2.5h3.4l.5 2.6 1.8.9 2.3-1.4 2.4 2.4-1.4 2.3.8 1.8 2.6.5v3.4l-2.6.5-.8 1.8 1.4 2.3-2.4 2.4-2.3-1.4-1.8.8-.5 2.6h-3.4l-.5-2.6-1.8-.8-2.3 1.4-2.4-2.4 1.4-2.3-.8-1.8-2.6-.5v-3.4l2.6-.5.8-1.8-1.4-2.3 2.4-2.4 2.3 1.4 1.8-.9z"
                  stroke={p.ink}
                  strokeWidth={1.7}
                  strokeLinejoin="round"
                />
                <Circle cx={12} cy={12} r={3.2} stroke={p.ink} strokeWidth={1.7} />
              </Svg>
            }
          />
        </Pressable>
      </View>
      {subtitle ? <Text style={[type.subhead, { color: p.inkMuted, marginTop: 2 }]}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingTop: 8, paddingBottom: 4 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  gear: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
});
