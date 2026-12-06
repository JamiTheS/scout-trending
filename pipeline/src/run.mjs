// Point d'entrée : un passage complet (toutes les 3 h via GitHub Actions).
// Produit OUT_DIR/v1/feed.json (lu par l'app) et OUT_DIR/v1/state.json (historique).
//
// Sources fiables uniquement :
// - listes : page Trending de GitHub (GitHub y écarte déjà les fausses étoiles) ;
// - radar : repos étoilés récemment par les développeurs les plus suivis de GitHub,
//   et repos déjà passés par Trending qui accélèrent à nouveau.
// La recherche GitHub n'est pas utilisée : elle remonte des repos aux étoiles achetées.
import { appendFile } from 'node:fs/promises';
import { scrapeTrending, fetchRepos, topDevelopers, recentStars, hasToken } from './github.mjs';
import { loadState, saveJson, record, prune, gain, spark, DAY, HOUR } from './history.mjs';
import { summarize, llmEnabled, fixFr } from './summarize.mjs';
import { isBlocked } from './safety.mjs';

const OUT = process.env.OUT_DIR || './site';
const LIST_SIZE = 25;
const RADAR_SIZE = 5;
const now = Date.now();

const state = await loadState(`${OUT}/v1/state.json`);
console.log(`Jeton GitHub : ${hasToken() ? 'oui' : 'non (mode REST limité)'} · IA : ${llmEnabled() ? 'oui' : 'non'}`);

// 1. Trending
const trending = {};
// NO_SCRAPE=1 : n'utilise que l'API officielle (listes calculées sur l'historique des étoiles).
for (const p of ['day', 'week', 'month']) {
  trending[p] = process.env.NO_SCRAPE === '1' ? [] : await scrapeTrending(p);
  console.log(`Trending ${p} : ${trending[p].length} repos`);
}
const scraped = trending.day.length > 0;
const trendIds = new Set(Object.values(trending).flat().map((t) => t.id));
for (const id of trendIds) {
  const r = (state.repos[id] ||= { pts: [], lastSeen: now });
  r.vetted = now; // validé par GitHub Trending
}
// Gain mensuel annoncé par GitHub : sert d'estimation pour « 3 mois » tant que l'historique est court.
for (const t of trending.month) state.repos[t.id].monthGain = Math.max(state.repos[t.id].monthGain || 0, t.gain);

// 2. Devs influents (liste rafraîchie chaque semaine) et leurs étoiles des dernières 48 h
if (hasToken() && (!state.influencers || now - state.influencers.at > 7 * DAY)) {
  const list = await topDevelopers(3);
  if (list.length) state.influencers = { at: now, list };
}
const starredBy = new Map(); // repo -> Set(logins)
if (hasToken() && state.influencers?.list?.length) {
  for (const login of state.influencers.list) {
    for (const s of await recentStars(login)) {
      if (now - s.at > 48 * HOUR || s.owner === login) continue;
      if (!starredBy.has(s.id)) starredBy.set(s.id, new Set());
      starredBy.get(s.id).add(login);
    }
  }
}
const devPicks = [...starredBy].filter(([, set]) => set.size >= 2).map(([id, set]) => ({ id, devs: set.size }));
for (const d of devPicks) (state.repos[d.id] ||= { pts: [], lastSeen: now }).vetted = now; // validé par des devs très suivis
console.log(`Radar devs influents : ${devPicks.length} repos étoilés par au moins 2 devs`);

// 3. Détails à jour : tout ce qui est suivi (avec jeton) ou au moins le Trending et le radar.
const want = new Set([...trendIds, ...devPicks.map((d) => d.id), ...(hasToken() ? Object.keys(state.repos) : [])]);
const metas = await fetchRepos([...want]);
// Secours : infos lues sur la page Trending si l'API n'a pas répondu pour un repo.
for (const t of Object.values(trending).flat()) if (!metas.has(t.id) && t.page.stars) metas.set(t.id, t.page);
for (const m of metas.values()) {
  const seen = trendIds.has(m.id) || starredBy.has(m.id);
  record(state, m.id, m.stars, now, seen);
}
const ok = (m) => m && !m.archived && !isBlocked(m);

// 4. Listes : Trending tel quel (trié par étoiles gagnées), sinon calcul sur l'historique.
const DAYS = { day: 1, week: 7, month: 30, quarter: 90 };
const eligible = () => [...metas.values()].filter((m) => ok(m) && state.repos[m.id]?.vetted);
const lists = {};
for (const p of ['day', 'week', 'month', 'quarter']) {
  if (p !== 'quarter' && trending[p].length) {
    lists[p] = trending[p].filter((t) => ok(metas.get(t.id))).map(({ id, gain }) => ({ id, gain })).sort((a, b) => b.gain - a.gain).slice(0, LIST_SIZE);
    continue;
  }
  lists[p] = eligible()
    .map((m) => {
      let g = gain(state, m.id, m, now, DAYS[p]).gain;
      if (p === 'quarter') g = Math.max(g, state.repos[m.id].monthGain || 0);
      return { id: m.id, gain: g };
    })
    .filter((x) => x.gain > 0)
    .sort((a, b) => b.gain - a.gain)
    .slice(0, LIST_SIZE);
}

// 5. Radar : pas dans le Trending du jour, et (étoilé par des devs influents OU en forte accélération).
const inDay = new Set(lists.day.map((x) => x.id));
const cands = new Map();
for (const d of devPicks) {
  const m = metas.get(d.id);
  if (!ok(m) || m.fork || inDay.has(d.id)) continue;
  cands.set(d.id, { id: d.id, reason: 'devs', devs: d.devs, score: d.devs * 100 });
}
for (const m of eligible()) {
  if (inDay.has(m.id) || m.fork) continue;
  const pts = state.repos[m.id]?.pts || [];
  const histH = pts.length ? (now - pts[0][0]) / HOUR : 0;
  if (histH < 96) continue;
  const g24 = gain(state, m.id, m, now, 1).gain;
  const g4 = gain(state, m.id, m, now, 4);
  if (g4.partial) continue;
  const accel = g24 / Math.max((g4.gain - g24) / 3, 5);
  if (g24 >= 40 && accel >= 2) {
    const prev = cands.get(m.id);
    const c = { id: m.id, reason: 'accel', accel: Math.round(accel * 10) / 10, g24, score: g24 * Math.min(accel, 10) / 10 };
    cands.set(m.id, prev ? { ...prev, accel: c.accel, g24, score: prev.score + c.score } : c);
  }
}
const radar = [...cands.values()]
  .sort((a, b) => b.score - a.score)
  .slice(0, RADAR_SIZE)
  .map(({ score, ...r }) => r);

// 6. Résumés (l'IA ne travaille que sur ce qui est affiché, une seule fois par repo)
const shown = [...new Set([...radar, ...lists.day, ...lists.week, ...lists.month, ...lists.quarter].map((x) => x.id))];
const n = await summarize(state, shown.map((id) => metas.get(id)).filter(Boolean));
console.log(`Résumés IA générés : ${n}`);

// 7. Flux pour l'app
const repos = {};
for (const id of shown) {
  const m = metas.get(id);
  if (!m) continue;
  const { archived, fork, ...pub } = m;
  const sum = state.summaries[id];
  const fr = sum ? { line: fixFr(sum.fr.line), who: fixFr(sum.fr.who) } : null;
  repos[id] = { ...pub, spark: spark(state, id, now), sum: sum ? { ...sum, fr } : null };
}
const feed = {
  v: 1,
  generatedAt: new Date(now).toISOString(),
  historyDays: Math.floor((now - (state.startedAt || now)) / DAY),
  source: scraped ? 'trending' : 'computed',
  lists,
  radar,
  repos,
};

prune(state, now);
await saveJson(`${OUT}/v1/feed.json`, feed);
await saveJson(`${OUT}/v1/state.json`, state);
console.log(`OK · ${shown.length} repos dans le flux · radar ${radar.length}`);

if (process.env.GITHUB_OUTPUT) await appendFile(process.env.GITHUB_OUTPUT, `degraded=${scraped || process.env.NO_SCRAPE === '1' ? 'false' : 'true'}\n`);
