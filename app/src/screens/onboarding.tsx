import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, useWindowDimensions, View, type ScrollViewInstance } from 'react-native';
import Animated, { useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PressableScale } from '@/components/pressable-scale';
import { Robot, type RobotName } from '@/components/robot';
import { requestNotifications } from '@/data/notify';
import { useStore } from '@/data/store';
import { t } from '@/i18n';
import { radius, type, usePalette, type Palette } from '@/theme';

const PAGES: { robot: RobotName; title: string; body: string; bg: keyof Palette }[] = [
  { robot: 'bolt', title: t.ob1Title, body: t.ob1Body, bg: 'peach' },
  { robot: 'scout', title: t.ob2Title, body: t.ob2Body, bg: 'mint' },
  { robot: 'nap', title: t.ob3Title, body: t.ob3Body, bg: 'lavender' },
];

function Dot({ on }: { on: boolean }) {
  const p = usePalette();
  const s = useAnimatedStyle(() => ({ width: withSpring(on ? 22 : 8, { damping: 16 }) }), [on]);
  return <Animated.View style={[styles.dot, { backgroundColor: on ? p.ink : p.line }, s]} />;
}

export function Onboarding() {
  const p = usePalette();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { setPrefs } = useStore();
  const [page, setPage] = useState(0);
  const ref = useRef<ScrollViewInstance>(null);
  const last = page === PAGES.length - 1;

  const go = async () => {
    if (!last) {
      ref.current?.scrollTo({ x: (page + 1) * width, animated: true });
      setPage(page + 1);
      return;
    }
    // Dernier écran : un seul bouton neutre qui ouvre la demande système (guideline 5.1.1(iv)).
    const granted = await requestNotifications();
    setPrefs({ onboarded: true, notifRadar: granted, notifFollowing: granted });
    router.replace('/');
  };

  return (
    <View style={{ flex: 1, backgroundColor: p.ground, paddingTop: insets.top, paddingBottom: insets.bottom + 16 }}>
      <ScrollView
        ref={ref}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(e) => setPage(Math.round(e.nativeEvent.contentOffset.x / width))}>
        {PAGES.map((pg) => (
          <View key={pg.robot} style={[styles.page, { width }]}>
            <View style={[styles.stage, { backgroundColor: p[pg.bg] }]}>
              <Robot name={pg.robot} style={styles.robot} />
            </View>
            <Text style={[type.largeTitle, styles.title, { color: p.ink }]}>{pg.title}</Text>
            <Text style={[type.body, styles.body, { color: p.inkMuted }]}>{pg.body}</Text>
          </View>
        ))}
      </ScrollView>
      <View style={styles.dots}>
        {PAGES.map((pg, i) => (
          <Dot key={pg.robot} on={i === page} />
        ))}
      </View>
      <PressableScale haptic onPress={go} accessibilityRole="button" style={[styles.btn, { backgroundColor: p.inverse }]}>
        <Text style={[styles.btnText, { color: p.onInverse }]}>{last ? t.continue : t.next}</Text>
      </PressableScale>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: 24, paddingTop: 24 },
  stage: { borderRadius: radius.lg, height: 340, alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden' },
  robot: { width: 250, height: 310 },
  title: { marginTop: 28, fontSize: 30, lineHeight: 36 },
  body: { marginTop: 10 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginBottom: 16 },
  dot: { height: 8, borderRadius: 4 },
  btn: { marginHorizontal: 24, minHeight: 54, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  btnText: { fontSize: 17, fontWeight: '700' },
});
