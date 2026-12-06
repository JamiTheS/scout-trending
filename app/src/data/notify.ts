// Alertes locales : calculées sur l'iPhone, une par jour au maximum (guideline 4.5.4 : opt-in, désactivables).
import * as BackgroundTask from 'expo-background-task';
import * as Notifications from 'expo-notifications';
import * as TaskManager from 'expo-task-manager';

import { lang, t, formatCount } from '@/i18n';
import { fetchFeed, loadFollows, loadNotif, loadPrefs, saveNotif, type NotifState } from '@/data/storage';
import type { Feed } from '@/data/types';

export const TASK = 'scout-refresh';
const today = () => new Date().toISOString().slice(0, 10);
const shortName = (id: string) => id.split('/')[1] ?? id;

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
});

type Alert = { title: string; body: string; url: string };

/** Choisit l'alerte à envoyer (ou aucune) et met à jour ce qui a déjà été vu. Pure : testable. */
export function pickAlert(
  feed: Feed,
  follows: string[],
  prefs: { notifRadar: boolean; notifFollowing: boolean },
  state: NotifState,
  day: string,
): { alert: Alert | null; next: NotifState } {
  const inDay = new Map(feed.lists.day.map((x) => [x.id, x.gain]));
  const followHits = follows.filter((id) => inDay.has(id) && !state.seenFollow.includes(`${day}:${id}`));
  const newRadar = feed.radar.filter((r) => !state.seenRadar.includes(r.id));
  const next: NotifState = {
    lastDay: state.lastDay,
    seenRadar: [...new Set([...state.seenRadar, ...feed.radar.map((r) => r.id)])].slice(-200),
    seenFollow: [...new Set([...state.seenFollow, ...followHits.map((id) => `${day}:${id}`)])].slice(-200),
  };
  if (state.lastDay === day) return { alert: null, next };

  let alert: Alert | null = null;
  if (prefs.notifFollowing && followHits.length) {
    const id = followHits[0];
    alert = { title: t.notifFollowTitle(shortName(id)), body: t.notifFollowBody(formatCount(inDay.get(id) ?? 0)), url: `/repo/${id}` };
  } else if (prefs.notifRadar && newRadar.length) {
    const r = newRadar[0];
    const repo = feed.repos[r.id];
    const line = repo?.sum?.[lang]?.line || repo?.desc || '';
    alert = { title: t.notifRadarTitle(shortName(r.id)), body: line, url: `/repo/${r.id}` };
  }
  if (alert) next.lastDay = day;
  return { alert, next };
}

/** App ouverte : l'utilisateur voit déjà tout, on marque comme vu sans notifier. */
export async function markSeen(feed: Feed) {
  const [follows, state] = await Promise.all([loadFollows(), loadNotif()]);
  const { next } = pickAlert(feed, follows, { notifRadar: false, notifFollowing: false }, state, today());
  await saveNotif({ ...next, lastDay: state.lastDay });
}

TaskManager.defineTask(TASK, async () => {
  try {
    const feed = await fetchFeed();
    if (!feed) return BackgroundTask.BackgroundTaskResult.Success;
    const [follows, prefs, state] = await Promise.all([loadFollows(), loadPrefs(), loadNotif()]);
    const { alert, next } = pickAlert(feed, follows, prefs, state, today());
    await saveNotif(next);
    if (alert) {
      const perm = await Notifications.getPermissionsAsync();
      if (perm.granted) {
        await Notifications.scheduleNotificationAsync({ content: { title: alert.title, body: alert.body, data: { url: alert.url } }, trigger: null });
      }
    }
    return BackgroundTask.BackgroundTaskResult.Success;
  } catch {
    return BackgroundTask.BackgroundTaskResult.Failed;
  }
});

/** Active ou coupe la vérification en arrière-plan selon les réglages. */
export async function syncBackgroundTask(enabled: boolean) {
  try {
    const registered = await TaskManager.isTaskRegisteredAsync(TASK);
    if (enabled && !registered) await BackgroundTask.registerTaskAsync(TASK, { minimumInterval: 180 });
    if (!enabled && registered) await BackgroundTask.unregisterTaskAsync(TASK);
  } catch {}
}

export async function requestNotifications(): Promise<boolean> {
  const cur = await Notifications.getPermissionsAsync();
  if (cur.granted) return true;
  if (!cur.canAskAgain) return false;
  const res = await Notifications.requestPermissionsAsync({ ios: { allowAlert: true, allowBadge: false, allowSound: false } });
  return res.granted;
}
