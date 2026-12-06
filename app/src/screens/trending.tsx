import { router } from 'expo-router';
import { useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';

import { EmptyState } from '@/components/empty-state';
import { PressableScale } from '@/components/pressable-scale';
import { RepoRow } from '@/components/repo-row';
import { Robot } from '@/components/robot';
import { ScreenHeader } from '@/components/screen-header';
import { Segmented } from '@/components/segmented';
import { useStore } from '@/data/store';
import { PERIODS, type Period } from '@/data/types';
import { formatAgo, t } from '@/i18n';
import { radius, space, type, usePalette } from '@/theme';

export function Trending() {
  const p = usePalette();
  const { feed, offline, refreshing, refresh } = useStore();
  const [period, setPeriod] = useState<Period>('day');
  if (!feed) return null;
  const items = feed.lists[period].filter((x) => feed.repos[x.id]);
  const radarCount = feed.radar.length;

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      style={{ backgroundColor: p.ground }}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={p.up} />}>
      <ScreenHeader title={t.trending} subtitle={offline ? t.offline : t.updated(formatAgo(feed.generatedAt))} />

      <PressableScale
        haptic
        onPress={() => router.navigate('/radar')}
        accessibilityRole="button"
        accessibilityLabel={`${t.scoutHero(radarCount)}. ${t.seeRadar}`}
        style={[styles.hero, { backgroundColor: p.mint }]}>
        <Robot name="scout" style={styles.heroRobot} />
        <View style={styles.heroText}>
          <Text style={[type.footnote, { color: p.up, fontWeight: '600' }]}>Scout · {t.radar}</Text>
          <Text style={[type.title, { color: p.ink, marginTop: 2 }]}>{t.scoutHero(radarCount)}</Text>
          <View style={[styles.cta, { backgroundColor: p.inverse }]}>
            <Text style={[type.footnote, { color: p.onInverse, fontWeight: '700' }]}>{t.seeRadar} →</Text>
          </View>
        </View>
      </PressableScale>

      <View style={{ marginTop: space.s3 }}>
        <Segmented options={PERIODS.map((v) => ({ value: v, label: t[v] }))} value={period} onChange={setPeriod} />
      </View>

      {items.length ? (
        <View key={period} style={[styles.card, { backgroundColor: p.surface }]}>
          {items.map((x, i) => (
            <RepoRow key={x.id} repo={feed.repos[x.id]} rank={i + 1} gain={x.gain} index={i} first={i === 0} />
          ))}
        </View>
      ) : null}

      <EmptyState robot="nap" title={t.endOfList} body={t.endOfListSub} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: space.s4, paddingBottom: 40 },
  hero: { flexDirection: 'row', alignItems: 'center', borderRadius: radius.lg, marginTop: space.s3, minHeight: 164, overflow: 'hidden' },
  heroRobot: { width: 122, height: 150, marginLeft: 8, marginTop: 10 },
  heroText: { flex: 1, paddingRight: 16, paddingLeft: 4 },
  cta: { alignSelf: 'flex-start', marginTop: 10, paddingHorizontal: 12, paddingVertical: 7, borderRadius: radius.pill },
  card: { borderRadius: radius.md, overflow: 'hidden', marginTop: space.s3 },
});
