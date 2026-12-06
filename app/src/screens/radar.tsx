import { RefreshControl, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { EmptyState } from '@/components/empty-state';
import { RadarScope } from '@/components/radar-scope';
import { RepoRow } from '@/components/repo-row';
import { Robot } from '@/components/robot';
import { ScreenHeader } from '@/components/screen-header';
import { useStore } from '@/data/store';
import type { RadarItem } from '@/data/types';
import { lang, t } from '@/i18n';
import { radius, space, type, usePalette } from '@/theme';

export function reasonText(r: RadarItem): string {
  if (r.reason === 'devs' && r.devs) return t.reasonDevs(r.devs);
  return t.reasonAccel((r.accel ?? 2).toFixed(1).replace('.', lang === 'fr' ? ',' : '.'));
}

export function Radar() {
  const p = usePalette();
  const { width } = useWindowDimensions();
  const { feed, refreshing, refresh } = useStore();
  if (!feed) return null;
  const items = feed.radar.filter((r) => feed.repos[r.id]);
  const scope = Math.min(250, width - 140);

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      style={{ backgroundColor: p.ground }}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={p.up} />}>
      <ScreenHeader title={t.radar} subtitle={t.radarSub} />

      <View style={[styles.stage, { backgroundColor: p.surface }]}>
        <View style={{ margin: 22 }}>
          <RadarScope ids={items.map((r) => r.id)} size={scope} />
        </View>
        <Robot name="scout" style={styles.robot} />
        <View style={[styles.bubble, { backgroundColor: p.inverse }]}>
          <Text style={[type.footnote, { color: p.onInverse, fontWeight: '600' }]}>{t.radarBubble(items.length)}</Text>
        </View>
      </View>

      {items.length ? (
        <View style={[styles.card, { backgroundColor: p.surface }]}>
          {items.map((r, i) => (
            <View key={r.id}>
              <RepoRow repo={feed.repos[r.id]} index={i} first={i === 0} />
              <Text style={[type.footnote, styles.reason, { color: p.up }]}>{reasonText(r)}</Text>
            </View>
          ))}
        </View>
      ) : (
        <EmptyState robot="nap" title={t.radarEmpty} />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: space.s4, paddingBottom: 40 },
  stage: { borderRadius: radius.lg, marginTop: space.s3, overflow: 'hidden', minHeight: 290 },
  robot: { position: 'absolute', right: -4, bottom: 4, width: 140, height: 172 },
  bubble: { position: 'absolute', right: 14, top: 14, maxWidth: 140, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 16, borderBottomRightRadius: 4 },
  card: { borderRadius: radius.md, overflow: 'hidden', marginTop: space.s3 },
  reason: { marginTop: -6, paddingLeft: 64, paddingRight: 12, paddingBottom: 10, fontWeight: '600' },
});
