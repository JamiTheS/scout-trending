// Passage complet contre un faux GitHub (aucun réseau).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const H = 3600e3;
const json = (o) => new Response(JSON.stringify(o), { status: 200, headers: { 'content-type': 'application/json' } });

function meta(id, stars) {
  return {
    nameWithOwner: id, description: `${id} does useful things. Second sentence.`, stargazerCount: stars, forkCount: 10,
    createdAt: '2025-01-01T00:00:00Z', pushedAt: new Date().toISOString(), homepageUrl: null, isArchived: false, isFork: false,
    primaryLanguage: { name: 'Rust' }, licenseInfo: { spdxId: 'MIT' }, owner: { avatarUrl: 'https://x/a.png' },
    repositoryTopics: { nodes: [{ topic: { name: 'cli' } }] },
  };
}

test('passage complet', async () => {
  const out = await mkdtemp(join(tmpdir(), 'scout-'));
  process.env.OUT_DIR = out;
  process.env.TRENDING_HTML_DIR = new URL('./fixtures', import.meta.url).pathname;
  process.env.GITHUB_TOKEN = 'test';
  delete process.env.LLM_URL;
  globalThis.fetch = async (url, opts = {}) => {
    url = String(url);
    if (url.endsWith('/graphql')) {
      const q = JSON.parse(opts.body).query;
      const data = {};
      for (const [, k, o, n] of q.matchAll(/(r\d+): repository\(owner: "([^"]+)", name: "([^"]+)"\)/g)) data[k] = meta(`${o}/${n}`, 1000);
      return json({ data });
    }
    if (url.includes('/search/users')) return json({ items: url.endsWith('&page=1') ? [{ login: 'u1' }, { login: 'u2' }, { login: 'u3' }] : [] });
    const m = url.match(/\/users\/(u\d)\/starred/);
    if (m) {
      const stars = [{ starred_at: new Date(Date.now() - 2 * H).toISOString(), repo: { full_name: 'hot/new-thing', owner: { login: 'hot' } } }];
      if (m[1] === 'u1') stars.push({ starred_at: new Date().toISOString(), repo: { full_name: 'solo/pick', owner: { login: 'solo' } } });
      return json(stars);
    }
    return new Response('', { status: 404 });
  };
  await import('../src/run.mjs');
  const feed = JSON.parse(await readFile(join(out, 'v1/feed.json'), 'utf8'));
  assert.deepEqual(feed.lists.day.map((x) => x.id), ['acme/rocket', 'foo/lib'], 'repo bloqué écarté, tri par gain');
  assert.deepEqual(feed.lists.month.map((x) => x.id), ['old/thing', 'acme/rocket']);
  assert.equal(feed.lists.quarter[0].id, 'old/thing', '3 mois : estimation par le gain mensuel au démarrage');
  assert.deepEqual(feed.radar, [{ id: 'hot/new-thing', reason: 'devs', devs: 3 }]);
  assert.equal(feed.repos['acme/rocket'].sum.fr.line, 'acme/rocket does useful things.');
  assert.equal(feed.repos['acme/rocket'].sum.ai, false);
  assert.ok(!feed.repos['bad/undress-ai']);
  const state = JSON.parse(await readFile(join(out, 'v1/state.json'), 'utf8'));
  assert.equal(state.influencers.list.length, 3);
});
