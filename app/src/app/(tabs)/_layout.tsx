import { Redirect } from 'expo-router';
import { NativeTabs } from 'expo-router/native-tabs';

import { useStore } from '@/data/store';
import { t } from '@/i18n';
import { usePalette } from '@/theme';

export default function TabsLayout() {
  const { prefs } = useStore();
  const p = usePalette();
  if (!prefs.onboarded) return <Redirect href="/onboarding" />;

  return (
    <NativeTabs tintColor={p.up}>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>{t.trending}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="chart.line.uptrend.xyaxis" md="trending_up" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="radar">
        <NativeTabs.Trigger.Label>{t.radar}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="dot.radiowaves.left.and.right" md="radar" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="following">
        <NativeTabs.Trigger.Label>{t.following}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'star', selected: 'star.fill' }} md="star" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
