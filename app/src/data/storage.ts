import AsyncStorage from '@react-native-async-storage/async-storage';

import { FEED_URL } from '@/config';
import { isFeed, type Feed } from '@/data/types';

const seed = require('../../assets/seed-feed.json') as Feed;

export type Prefs = { onboarded: boolean; notifRadar: boolean; notifFollowing: boolean };
export const defaultPrefs: Prefs = { onboarded: false, notifRadar: true, notifFollowing: true };

export type NotifState = { lastDay: string | null; seenRadar: string[]; seenFollow: string[] };
const defaultNotif: NotifState = { lastDay: null, seenRadar: [], seenFollow: [] };

const K = { feed: 'scout.feed.v1', follows: 'scout.follows', prefs: 'scout.prefs', notif: 'scout.notif' };

async function getJson<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? { ...fallback, ...JSON.parse(raw) } : fallback;
  } catch {
    return fallback;
  }
}
const setJson = (key: string, v: unknown) => AsyncStorage.setItem(key, JSON.stringify(v)).catch(() => {});

/** Dernier flux enregistré, sinon le flux embarqué dans l'app (repli complet hors ligne). */
export async function loadCachedFeed(): Promise<Feed> {
  try {
    const raw = await AsyncStorage.getItem(K.feed);
    const f = raw ? JSON.parse(raw) : null;
    if (isFeed(f) && Date.parse(f.generatedAt) >= Date.parse(seed.generatedAt)) return f;
  } catch {}
  return seed;
}

/** Télécharge le flux à jour. null si hors ligne ou invalide. */
export async function fetchFeed(timeoutMs = 15000): Promise<Feed | null> {
  if (!FEED_URL) return null;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(`${FEED_URL}?t=${Math.floor(Date.now() / 600000)}`, { signal: ctrl.signal });
    if (!res.ok) return null;
    const f = await res.json();
    if (!isFeed(f)) return null;
    await setJson(K.feed, f);
    return f;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export const loadFollows = async () => (await getJson<{ ids: string[] }>(K.follows, { ids: [] })).ids;
export const saveFollows = (ids: string[]) => setJson(K.follows, { ids });
export const loadPrefs = () => getJson<Prefs>(K.prefs, defaultPrefs);
export const savePrefs = (p: Prefs) => setJson(K.prefs, p);
export const loadNotif = () => getJson<NotifState>(K.notif, defaultNotif);
export const saveNotif = (n: NotifState) => setJson(K.notif, n);
