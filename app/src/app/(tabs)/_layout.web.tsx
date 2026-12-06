// Version navigateur (aperçus uniquement). Sur iPhone, c'est _layout.tsx :
// barre d'onglets native iOS, en bas de l'écran.
import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import { Text, type ColorValue } from 'react-native';

import { useStore } from '@/data/store';
import { t } from '@/i18n';
import { usePalette } from '@/theme';

const glyph = (g: string) =>
  function Icon({ color }: { color: ColorValue }) {
    return <Text style={{ color, fontSize: 18 }}>{g}</Text>;
  };

export default function TabsLayoutWeb() {
  const { prefs } = useStore();
  const p = usePalette();
  if (!prefs.onboarded) return <Redirect href="/onboarding" />;
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: p.up,
        tabBarInactiveTintColor: p.inkMuted,
        tabBarStyle: { backgroundColor: p.surface, borderTopColor: p.line },
      }}>
      <Tabs.Screen name="index" options={{ title: t.trending, tabBarIcon: glyph('↗') }} />
      <Tabs.Screen name="radar" options={{ title: t.radar, tabBarIcon: glyph('◎') }} />
      <Tabs.Screen name="following" options={{ title: t.following, tabBarIcon: glyph('☆') }} />
    </Tabs>
  );
}
