// Format du flux publié par le pipeline (pipeline/src/run.mjs), version 1.
export type Period = 'day' | 'week' | 'month' | 'quarter';
export const PERIODS: Period[] = ['day', 'week', 'month', 'quarter'];

export type Summary = {
  fr: { line: string; who: string };
  en: { line: string; who: string };
  kind: string;
  level: string;
  ai: boolean;
};

export type Repo = {
  id: string;
  desc: string;
  lang: string | null;
  stars: number;
  forks: number;
  topics: string[];
  created: string | null;
  pushed: string | null;
  license: string | null;
  homepage: string | null;
  avatar: string | null;
  spark: number[];
  sum: Summary | null;
};

export type ListItem = { id: string; gain: number };

export type RadarItem = {
  id: string;
  reason: 'devs' | 'accel';
  devs?: number;
  accel?: number;
  g24?: number;
};

export type Feed = {
  v: 1;
  generatedAt: string;
  historyDays: number;
  source: 'trending' | 'computed';
  lists: Record<Period, ListItem[]>;
  radar: RadarItem[];
  repos: Record<string, Repo>;
};

export function isFeed(x: unknown): x is Feed {
  const f = x as Feed;
  return !!f && f.v === 1 && typeof f.generatedAt === 'string' && !!f.lists && Array.isArray(f.lists.day) && !!f.repos && Array.isArray(f.radar);
}
