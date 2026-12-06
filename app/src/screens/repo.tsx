import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { Linking, Pressable, ScrollView, Share, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, ZoomIn } from 'react-native-reanimated';

import { EmptyState } from '@/components/empty-state';
import { PressableScale } from '@/components/pressable-scale';
import { Robot, type RobotName } from '@/components/robot';
import { Sparkline } from '@/components/sparkline';
import { REPO_URL } from '@/config';
import { useStore } from '@/data/store';
import { PERIODS, type Period } from '@/data/types';
import { formatCount, lang, t } from '@/i18n';
import { reasonText } from '@/screens/radar';
import { font, pastelFor, radius, space, type, usePalette } from '@/theme';

export function RepoDetail({ id }: { id: string }) {
  const p = usePalette();
  const { width } = useWindowDimensions();
  const { feed, follows, toggleFollow } = useStore();
  const repo = feed?.repos[id];
  if (!feed || !repo) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', backgroundColor: p.ground }}>
        <EmptyState robot="nap" title={t.notFound} />
      </View>
    );
  }

  const [owner, name] = id.split('/');
  let best: { rank: number; period: Period; gain: number } | null = null;
  for (const per of PERIODS) {
    const i = feed.lists[per].findIndex((x) => x.id === id);
    if (i >= 0 && (!best || i + 1 < best.rank)) best = { rank: i + 1, period: per, gain: feed.lists[per][i].gain };
  }
  const radar = feed.radar.find((r) => r.id === id);
  const robot: RobotName | null = best && best.rank <= 3 ? 'bolt' : radar ? 'scout' : null;
  const heroBg = robot === 'bolt' ? p.peach : robot === 'scout' ? p.mint : pastelFor(id, p);
  const sum = repo.sum;
  const line = sum?.[lang].line || repo.desc;
  const followed = follows.includes(id);
  const url = `https://github.com/${id}`;
  const chartW = width - space.s4 * 2 - 32;

  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic" style={{ backgroundColor: p.ground }} contentContainerStyle={styles.content}>
      <Animated.View entering={FadeIn.duration(300)} style={[styles.hero, { backgroundColor: heroBg }]}>
        <View style={styles.heroText}>
          {best ? (
            <Animated.View entering={ZoomIn.springify().damping(12).delay(150)} style={[styles.badge, { backgroundColor: p.surface }]}>
              <Text style={[type.footnote, { color: p.ink, fontWeight: '700' }]}>{t.rankOf(best.rank, t.periodWord[best.period])}</Text>
            </Animated.View>
          ) : radar ? (
            <View style={[styles.badge, { backgroundColor: p.surface }]}>
              <Text style={[type.footnote, { color: p.up, fontWeight: '700' }]}>{t.radar}</Text>
            </View>
          ) : null}
          <Text style={[styles.name, { color: p.ink }]} numberOfLines={2} adjustsFontSizeToFit accessibilityRole="header">
            {name}
          </Text>
          <View style={styles.ownerRow}>
            {repo.avatar ? <Image source={repo.avatar} style={styles.ownerAvatar} /> : null}
            <Text style={[type.subhead, { color: p.inkMuted, flexShrink: 1 }]} numberOfLines={1}>
              {owner}
              {repo.lang ? ` · ${repo.lang}` : ''}
            </Text>
          </View>
          {best ? <Text style={[styles.gain, { color: p.up }]}>↑ {formatCount(best.gain)} ★</Text> : null}
        </View>
        {robot ? <Robot name={robot} style={styles.heroRobot} /> : null}
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(80).springify().damping(18)} style={[styles.card, { backgroundColor: p.surface }]}>
        <Text style={[type.footnote, { color: p.inkMuted, fontWeight: '600' }]}>{t.oneSentence}</Text>
        <Text style={[type.body, { color: p.ink, marginTop: 4 }]}>{line}</Text>
        {radar ? <Text style={[type.subhead, { color: p.up, fontWeight: '600', marginTop: 8 }]}>{reasonText(radar)}</Text> : null}
        {sum ? (
          <View style={styles.chips}>
            <Chip bg={p.sky} label={t.forWho} value={sum[lang].who} />
            {sum.ai ? <Chip bg={p.lavender} label={t.kindLabel} value={t.kinds[sum.kind] ?? t.kinds.other} /> : null}
            {sum.ai ? <Chip bg={p.butter} label={t.levelLabel} value={t.levels[sum.level] ?? t.levels.medium} /> : null}
          </View>
        ) : null}
        <Text style={[type.footnote, { color: p.inkMuted, marginTop: 10 }]}>{sum?.ai ? t.aiNote : t.ghNote}</Text>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(160).springify().damping(18)} style={[styles.card, { backgroundColor: p.surface }]}>
        {repo.spark.length >= 3 ? (
          <>
            <View style={styles.chartHead}>
              <Text style={[type.footnote, { color: p.inkMuted, fontWeight: '600' }]}>{t.starsChart(repo.spark.length)}</Text>
              <Text style={[type.footnote, { color: p.inkMuted }]}>{t.totalStars(formatCount(repo.stars))}</Text>
            </View>
            <View style={{ marginTop: 8 }}>
              <Sparkline values={repo.spark} width={chartW} />
            </View>
          </>
        ) : null}
        <View style={styles.stats}>
          <Stat label={t.stars} value={formatCount(repo.stars)} />
          <Stat label={t.forks} value={formatCount(repo.forks)} />
          <Stat label={t.language} value={repo.lang ?? '—'} />
          <Stat label={t.license} value={repo.license ?? '—'} />
        </View>
      </Animated.View>

      <View style={styles.actions}>
        <PressableScale
          onPress={() => {
            Haptics.notificationAsync(followed ? Haptics.NotificationFeedbackType.Warning : Haptics.NotificationFeedbackType.Success);
            toggleFollow(id);
          }}
          accessibilityRole="button"
          accessibilityState={{ selected: followed }}
          outerStyle={styles.flex1}
          style={[styles.btn, { backgroundColor: followed ? p.mint : p.inverse }]}>
          <Text style={[styles.btnText, { color: followed ? p.up : p.onInverse }]}>{followed ? `✓ ${t.followed}` : t.follow}</Text>
        </PressableScale>
        <PressableScale onPress={() => Linking.openURL(url)} accessibilityRole="link" outerStyle={styles.flex1} style={[styles.btn, { backgroundColor: p.surface }]}>
          <Text style={[styles.btnText, { color: p.ink }]}>{t.openGitHub}</Text>
        </PressableScale>
      </View>

      <View style={styles.links}>
        <Pressable onPress={() => Share.share({ message: `${name} — ${line}\n${url}` })} hitSlop={8} accessibilityRole="button">
          <Text style={[type.subhead, { color: p.up, fontWeight: '600' }]}>{t.share}</Text>
        </Pressable>
        {REPO_URL ? (
          <Pressable
            onPress={() => Linking.openURL(`${REPO_URL}/issues/new?title=${encodeURIComponent(`${t.report}: ${id}`)}`)}
            hitSlop={8}
            accessibilityRole="link">
            <Text style={[type.subhead, { color: p.inkMuted }]}>{t.report}</Text>
          </Pressable>
        ) : null}
      </View>
    </ScrollView>
  );
}

function Chip({ bg, label, value }: { bg: string; label: string; value: string }) {
  const p = usePalette();
  return (
    <View style={[styles.chip, { backgroundColor: bg }]}>
      <Text style={[type.footnote, { color: p.inkMuted }]}>{label}</Text>
      <Text style={[type.subhead, { color: p.ink, fontWeight: '600' }]} numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  const p = usePalette();
  return (
    <View style={styles.stat}>
      <Text style={[type.footnote, { color: p.inkMuted }]}>{label}</Text>
      <Text style={[type.number, { color: p.ink, fontSize: 17 }]} numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: space.s4, paddingBottom: 48 },
  hero: { flexDirection: 'row', borderRadius: radius.lg, minHeight: 196, overflow: 'hidden', marginTop: space.s2 },
  heroText: { flex: 1, padding: 18, justifyContent: 'center' },
  heroRobot: { width: 130, height: 176, alignSelf: 'flex-end', marginRight: 4 },
  badge: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 5, borderRadius: radius.pill, marginBottom: 8 },
  name: { fontFamily: font.rounded, fontSize: 28, lineHeight: 32, fontWeight: '800' },
  ownerRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  ownerAvatar: { width: 18, height: 18, borderRadius: 9 },
  gain: { fontFamily: font.rounded, fontSize: 22, fontWeight: '800', marginTop: 10 },
  card: { borderRadius: radius.md, padding: 16, marginTop: space.s3 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12, minWidth: '30%', flexGrow: 1 },
  chartHead: { flexDirection: 'row', justifyContent: 'space-between' },
  stats: { flexDirection: 'row', marginTop: 12 },
  stat: { flex: 1 },
  actions: { flexDirection: 'row', gap: 10, marginTop: space.s3 },
  flex1: { flex: 1 },
  btn: { minHeight: 50, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12 },
  btnText: { fontSize: 17, fontWeight: '700' },
  links: { flexDirection: 'row', justifyContent: 'center', gap: 28, marginTop: space.s4 },
});
