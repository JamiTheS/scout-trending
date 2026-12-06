import { Image } from 'expo-image';
import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { PressableScale } from '@/components/pressable-scale';
import { formatCount, lang } from '@/i18n';
import type { Repo } from '@/data/types';
import { font, pastelFor, radius, type, usePalette } from '@/theme';

type Props = { repo: Repo; rank?: number; gain?: number; caption?: string; index: number; first?: boolean };

export function RepoRow({ repo, rank, gain, caption, index, first }: Props) {
  const p = usePalette();
  const [owner, name] = repo.id.split('/');
  const line = caption ?? (repo.sum?.[lang].line || repo.desc);
  const hot = rank === 1;
  return (
    <Animated.View entering={FadeInDown.delay(Math.min(index, 10) * 45).springify().damping(18)}>
      <PressableScale
        scaleTo={0.985}
        onPress={() => router.push({ pathname: '/repo/[owner]/[name]', params: { owner, name } })}
        accessibilityRole="button"
        accessibilityLabel={`${rank ? `${rank}. ` : ''}${name}, ${line}${gain ? `, +${gain}` : ''}`}
        style={[styles.row, !first && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: p.line }]}>
        {rank != null && <Text style={[styles.rank, { color: p.inkMuted }]}>{rank}</Text>}
        <View style={[styles.avatarWrap, { backgroundColor: pastelFor(repo.id, p) }]}>
          {repo.avatar ? (
            <Image source={repo.avatar} style={styles.avatar} transition={200} />
          ) : (
            <Text style={[styles.initial, { color: p.ink }]}>{name[0]?.toUpperCase()}</Text>
          )}
        </View>
        <View style={styles.text}>
          <Text style={[type.headline, { color: p.ink }]} numberOfLines={1}>
            {name}
          </Text>
          <Text style={[type.subhead, { color: p.inkMuted }]} numberOfLines={2}>
            {line}
          </Text>
        </View>
        {gain != null && (
          <View style={[styles.pill, { backgroundColor: hot ? p.mint : p.ground }]}>
            <Text style={[type.number, { color: hot ? p.up : p.ink }]}>↑ {formatCount(gain)}</Text>
          </View>
        )}
      </PressableScale>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, paddingHorizontal: 12, minHeight: 68 },
  rank: { width: 24, textAlign: 'center', fontFamily: font.rounded, fontSize: 17, fontWeight: '800' },
  avatarWrap: { width: 42, height: 42, borderRadius: 13, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  avatar: { width: 42, height: 42 },
  initial: { fontFamily: font.rounded, fontSize: 18, fontWeight: '800' },
  text: { flex: 1, minWidth: 0 },
  pill: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: radius.pill },
});
