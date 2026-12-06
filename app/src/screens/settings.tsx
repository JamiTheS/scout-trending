import * as Application from 'expo-application';
import * as Notifications from 'expo-notifications';
import { useFocusEffect } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useCallback, useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';

import { PRIVACY_URL, SUPPORT_URL } from '@/config';
import { requestNotifications } from '@/data/notify';
import { useStore } from '@/data/store';
import type { Prefs } from '@/data/storage';
import { t } from '@/i18n';
import { radius, space, type, usePalette } from '@/theme';

export function Settings() {
  const p = usePalette();
  const { prefs, setPrefs } = useStore();
  const [denied, setDenied] = useState(false);

  useFocusEffect(
    useCallback(() => {
      Notifications.getPermissionsAsync().then((s) => setDenied(!s.granted && !s.canAskAgain));
    }, []),
  );

  const toggle = async (key: keyof Pick<Prefs, 'notifRadar' | 'notifFollowing'>, value: boolean) => {
    if (value && !(await requestNotifications())) {
      setDenied(true);
      return;
    }
    setPrefs({ [key]: value });
  };

  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic" style={{ backgroundColor: p.ground }} contentContainerStyle={styles.content}>
      <Text style={[type.footnote, styles.section, { color: p.inkMuted }]}>{t.notifications.toUpperCase()}</Text>
      <View style={[styles.card, { backgroundColor: p.surface }]}>
        <ToggleRow label={t.notifRadar} value={prefs.notifRadar && !denied} onChange={(v) => toggle('notifRadar', v)} />
        <View style={[styles.sep, { backgroundColor: p.line }]} />
        <ToggleRow label={t.notifFollowing} value={prefs.notifFollowing && !denied} onChange={(v) => toggle('notifFollowing', v)} />
      </View>
      <Text style={[type.footnote, styles.footer, { color: p.inkMuted }]}>{t.notifFooter}</Text>
      {denied ? (
        <Pressable onPress={() => Linking.openSettings()} accessibilityRole="button" style={styles.footer}>
          <Text style={[type.footnote, { color: p.inkMuted }]}>{t.notifDenied}</Text>
          <Text style={[type.subhead, { color: p.up, fontWeight: '600', marginTop: 4 }]}>{t.openSettings}</Text>
        </Pressable>
      ) : null}

      <Text style={[type.footnote, styles.section, { color: p.inkMuted }]}>{t.about.toUpperCase()}</Text>
      <View style={[styles.card, { backgroundColor: p.surface }]}>
        <LinkRow label={t.support} url={SUPPORT_URL} />
        <View style={[styles.sep, { backgroundColor: p.line }]} />
        <LinkRow label={t.privacy} url={PRIVACY_URL} />
        <View style={[styles.sep, { backgroundColor: p.line }]} />
        <View style={styles.row}>
          <Text style={[type.body, { color: p.ink, flex: 1 }]}>{t.version}</Text>
          <Text style={[type.body, { color: p.inkMuted }]}>{Application.nativeApplicationVersion ?? '1.0.0'}</Text>
        </View>
      </View>
      <Text style={[type.footnote, styles.footer, { color: p.inkMuted }]}>{t.credits}</Text>
    </ScrollView>
  );
}

function ToggleRow({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  const p = usePalette();
  return (
    <View style={styles.row}>
      <Text style={[type.body, { color: p.ink, flex: 1 }]}>{label}</Text>
      <Switch value={value} onValueChange={onChange} trackColor={{ true: p.up }} accessibilityLabel={label} />
    </View>
  );
}

function LinkRow({ label, url }: { label: string; url: string }) {
  const p = usePalette();
  return (
    <Pressable onPress={() => WebBrowser.openBrowserAsync(url)} accessibilityRole="link" style={styles.row}>
      <Text style={[type.body, { color: p.ink, flex: 1 }]}>{label}</Text>
      <Text style={[type.body, { color: p.inkMuted }]}>›</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: space.s4, paddingBottom: 40 },
  section: { marginTop: space.s5, marginBottom: 6, marginLeft: 16 },
  card: { borderRadius: radius.md, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 50, paddingHorizontal: 16, paddingVertical: 8 },
  sep: { height: StyleSheet.hairlineWidth, marginLeft: 16 },
  footer: { marginTop: 8, marginHorizontal: 16 },
});
