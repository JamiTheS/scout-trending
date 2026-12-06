import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, Text, View } from 'react-native';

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
          <SymbolView name="gearshape" size={20} tintColor={p.ink} />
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
