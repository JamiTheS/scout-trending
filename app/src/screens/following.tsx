import { ScrollView, StyleSheet, View } from 'react-native';

import { EmptyState } from '@/components/empty-state';
import { RepoRow } from '@/components/repo-row';
import { ScreenHeader } from '@/components/screen-header';
import { useStore } from '@/data/store';
import type { Repo } from '@/data/types';
import { formatCount, t } from '@/i18n';
import { radius, space, usePalette } from '@/theme';

export function Following() {
  const p = usePalette();
  const { feed, follows } = useStore();
  if (!feed) return null;
  const inDay = new Map(feed.lists.day.map((x) => [x.id, x.gain]));
  // Un repo suivi qui n'est plus dans le flux reste affiché, avec les infos minimales.
  const repos: Repo[] = follows.map(
    (id) => feed.repos[id] ?? { id, desc: '', lang: null, stars: 0, forks: 0, topics: [], created: null, pushed: null, license: null, homepage: null, avatar: `https://github.com/${id.split('/')[0]}.png?size=96`, spark: [], sum: null },
  );
  const sorted = [...repos].sort((a, b) => (inDay.get(b.id) ?? -1) - (inDay.get(a.id) ?? -1));

  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic" style={{ backgroundColor: p.ground }} contentContainerStyle={styles.content}>
      <ScreenHeader title={t.following} />
      {sorted.length ? (
        <View style={[styles.card, { backgroundColor: p.surface }]}>
          {sorted.map((r, i) => (
            <RepoRow
              key={r.id}
              repo={r}
              index={i}
              first={i === 0}
              gain={inDay.get(r.id)}
              caption={inDay.has(r.id) ? t.inTrendingToday(formatCount(inDay.get(r.id)!)) : t.notInTrending}
            />
          ))}
        </View>
      ) : (
        <EmptyState robot="nap" title={t.followingEmpty} body={t.followingEmptySub} />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: space.s4, paddingBottom: 40 },
  card: { borderRadius: radius.md, overflow: 'hidden', marginTop: space.s3 },
});
