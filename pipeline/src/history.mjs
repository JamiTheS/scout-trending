// Historique des étoiles : un point à chaque passage, compacté à un point par jour après 72 h.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';

export const HOUR = 3600e3;
export const DAY = 24 * HOUR;
const KEEP_DAYS = 100;

export async function loadState(path) {
  try {
    return JSON.parse(await readFile(path, 'utf8'));
  } catch {
    return { v: 1, startedAt: Date.now(), repos: {}, summaries: {} };
  }
}

export async function saveJson(path, data) {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, JSON.stringify(data));
}

export function record(state, id, stars, now, seen = false) {
  const r = (state.repos[id] ||= { pts: [], lastSeen: now });
  const last = r.pts[r.pts.length - 1];
  if (!last || now - last[0] > 30 * 60e3) r.pts.push([now, stars]);
  else last[1] = stars;
  if (seen) r.lastSeen = now;
}

export function prune(state, now) {
  for (const [id, r] of Object.entries(state.repos)) {
    if (now - r.lastSeen > KEEP_DAYS * DAY) {
      delete state.repos[id];
      delete state.summaries?.[id];
      continue;
    }
    const recent = r.pts.filter((p) => now - p[0] <= 72 * HOUR);
    const byDay = new Map();
    for (const p of r.pts) {
      if (now - p[0] > 72 * HOUR && now - p[0] <= KEEP_DAYS * DAY) byDay.set(Math.floor(p[0] / DAY), p);
    }
    r.pts = [...byDay.values(), ...recent].sort((a, b) => a[0] - b[0]);
  }
}

/** Étoiles à l'instant t, par interpolation. null si t précède l'historique. */
export function starsAt(pts, t) {
  if (!pts.length || t < pts[0][0]) return null;
  for (let i = pts.length - 1; i >= 0; i--) {
    if (pts[i][0] <= t) {
      const a = pts[i];
      const b = pts[i + 1];
      if (!b) return a[1];
      return a[1] + ((b[1] - a[1]) * (t - a[0])) / (b[0] - a[0]);
    }
  }
  return null;
}

/**
 * Étoiles gagnées sur `days` jours.
 * Exact si le repo est né dans la fenêtre ; sinon basé sur l'historique (partial=true si trop court).
 */
export function gain(state, id, meta, now, days) {
  const from = now - days * DAY;
  if (meta?.created && Date.parse(meta.created) >= from) return { gain: meta.stars, partial: false };
  const pts = state.repos[id]?.pts || [];
  if (!pts.length) return { gain: 0, partial: true };
  const s0 = starsAt(pts, from);
  const cur = meta?.stars ?? pts[pts.length - 1][1];
  if (s0 == null) return { gain: Math.max(0, cur - pts[0][1]), partial: true };
  return { gain: Math.max(0, Math.round(cur - s0)), partial: false };
}

/** Série quotidienne des `n` derniers jours (pour la courbe de la fiche). */
export function spark(state, id, now, n = 14) {
  const pts = state.repos[id]?.pts || [];
  const out = [];
  for (let d = n - 1; d >= 0; d--) {
    const v = starsAt(pts, now - d * DAY);
    if (v != null) out.push(Math.round(v));
  }
  return out;
}
