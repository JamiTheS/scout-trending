import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';

import { markSeen, syncBackgroundTask } from '@/data/notify';
import { defaultPrefs, fetchFeed, loadCachedFeed, loadFollows, loadPrefs, saveFollows, savePrefs, type Prefs } from '@/data/storage';
import type { Feed } from '@/data/types';

type Store = {
  ready: boolean;
  feed: Feed | null;
  offline: boolean;
  refreshing: boolean;
  refresh: () => Promise<void>;
  follows: string[];
  toggleFollow: (id: string) => void;
  prefs: Prefs;
  setPrefs: (p: Partial<Prefs>) => void;
};

const Ctx = createContext<Store | null>(null);
const STALE_MS = 30 * 60e3;

export function StoreProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [feed, setFeed] = useState<Feed | null>(null);
  const [offline, setOffline] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [follows, setFollows] = useState<string[]>([]);
  const [prefs, setPrefsState] = useState<Prefs>(defaultPrefs);
  const lastFetch = useRef(0);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    const f = await fetchFeed();
    lastFetch.current = Date.now();
    if (f) {
      setFeed(f);
      setOffline(false);
      markSeen(f);
    } else {
      setOffline(true);
    }
    setRefreshing(false);
  }, []);

  useEffect(() => {
    (async () => {
      const [cached, fl, p] = await Promise.all([loadCachedFeed(), loadFollows(), loadPrefs()]);
      setFeed(cached);
      setFollows(fl);
      setPrefsState(p);
      setReady(true);
      refresh();
    })();
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active' && Date.now() - lastFetch.current > STALE_MS) refresh();
    });
    return () => sub.remove();
  }, [refresh]);

  useEffect(() => {
    if (ready) syncBackgroundTask(prefs.onboarded && (prefs.notifRadar || prefs.notifFollowing));
  }, [ready, prefs]);

  const toggleFollow = useCallback((id: string) => {
    setFollows((cur) => {
      const next = cur.includes(id) ? cur.filter((x) => x !== id) : [id, ...cur];
      saveFollows(next);
      return next;
    });
  }, []);

  const setPrefs = useCallback((p: Partial<Prefs>) => {
    setPrefsState((cur) => {
      const next = { ...cur, ...p };
      savePrefs(next);
      return next;
    });
  }, []);

  return (
    <Ctx.Provider value={{ ready, feed, offline, refreshing, refresh, follows, toggleFollow, prefs, setPrefs }}>{children}</Ctx.Provider>
  );
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore hors StoreProvider');
  return s;
}
