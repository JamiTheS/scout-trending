// Version navigateur (aperçus uniquement). Sur iPhone, c'est _layout.tsx :
// barre d'onglets native iOS. Ici, une barre flottante qui l'imite pour les aperçus.
import { Redirect } from 'expo-router';
import { Tabs, type BottomTabBarProps } from 'expo-router/js-tabs';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { useStore } from '@/data/store';
import { t } from '@/i18n';
import { usePalette } from '@/theme';

type IconProps = { color: string; active: boolean };

function TrendIcon({ color }: IconProps) {
  return (
    <Svg width={26} height={26} viewBox="0 0 26 26" fill="none">
      <Path d="M3 4v19h20" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M7 17l5-5 3.5 3.5L22 8.5" stroke={color} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M17.5 8.5H22V13" stroke={color} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function RadarIcon({ color }: IconProps) {
  return (
    <Svg width={30} height={26} viewBox="0 0 30 26" fill="none">
      <Circle cx={15} cy={13} r={2.6} fill={color} />
      <Path d="M10 8a7 7 0 0 0 0 10M20 8a7 7 0 0 1 0 10" stroke={color} strokeWidth={2} strokeLinecap="round" />
      <Path d="M6 4a12.5 12.5 0 0 0 0 18M24 4a12.5 12.5 0 0 1 0 18" stroke={color} strokeWidth={2} strokeLinecap="round" />
    </Svg>
  );
}

function StarIcon({ color, active }: IconProps) {
  return (
    <Svg width={26} height={26} viewBox="0 0 24 24">
      <Path
        d="M12 2.8l2.75 5.6 6.15.9-4.45 4.33 1.05 6.12L12 16.86l-5.5 2.9 1.05-6.13L3.1 9.3l6.15-.9z"
        fill={active ? color : 'none'}
        stroke={color}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

const ICONS: Record<string, (p: IconProps) => React.ReactElement> = { index: TrendIcon, radar: RadarIcon, following: StarIcon };

function FloatingTabBar({ state, descriptors, navigateToTab }: BottomTabBarProps) {
  const p = usePalette();
  return (
    <View pointerEvents="box-none" style={styles.wrap}>
      <View style={[styles.bar, { backgroundColor: p.surface + 'E6', borderColor: p.line }, glass]}>
        {state.routes.map((route, i) => {
          const active = state.index === i;
          const color = active ? p.up : p.ink;
          const Icon = ICONS[route.name] ?? TrendIcon;
          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              onPress={() => navigateToTab(route.key)}
              style={[styles.item, active && { backgroundColor: p.line + 'B0' }]}>
              <Icon color={color} active={active} />
              <Text style={[styles.label, { color }]}>{descriptors[route.key].options.title}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export default function TabsLayoutWeb() {
  const { prefs } = useStore();
  if (!prefs.onboarded) return <Redirect href="/onboarding" />;
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <FloatingTabBar {...props} />}>
      <Tabs.Screen name="index" options={{ title: t.trending }} />
      <Tabs.Screen name="radar" options={{ title: t.radar }} />
      <Tabs.Screen name="following" options={{ title: t.following }} />
    </Tabs>
  );
}

// Effet verre dépoli (web uniquement).
const glass = { backdropFilter: 'blur(20px) saturate(180%)' } as object;

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, bottom: 20, alignItems: 'center' },
  bar: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
    boxShadow: '0 8px 30px rgba(29,27,34,0.14)',
  },
  item: { width: 112, height: 58, borderRadius: 999, alignItems: 'center', justifyContent: 'center', gap: 1 },
  label: { fontSize: 11, fontWeight: '600' },
});
