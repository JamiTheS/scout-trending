import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseTrending } from '../src/github.mjs';
import { gain, starsAt, prune, record } from '../src/history.mjs';
import { isBlocked } from '../src/safety.mjs';

const html = `<div><article class="Box-row">
<h2 class="h3 lh-condensed"><a data-view-component="true" class="Link" href="/acme/rocket-cli"><svg></svg><span class="text-normal">acme /</span> rocket-cli</a></h2>
<p class="col-9 color-fg-muted my-1">A fast CLI</p><div class="f6"><a href="/acme/rocket-cli/stargazers"> 12,345</a>
<span class="d-inline-block float-sm-right"><svg></svg> 1,234 stars today</span></div></article>
<article class="Box-row"><h2 class="h3"><a href="/foo/bar.js">x</a></h2><span>87 stars this week</span></article></div>`;

test('parseTrending', () => {
  const r = parseTrending(html);
  assert.deepEqual(r.map(({ id, gain }) => ({ id, gain })), [{ id: 'acme/rocket-cli', gain: 1234 }, { id: 'foo/bar.js', gain: 87 }]);
  assert.equal(r[0].page.desc, 'A fast CLI');
  assert.deepEqual(parseTrending('<html>nothing</html>'), []);
});

test('history gain', () => {
  const D = 864e5, now = 100 * D;
  const s = { repos: {}, summaries: {} };
  record(s, 'a/b', 100, now - 10 * D, true);
  record(s, 'a/b', 300, now - 2 * D, true);
  record(s, 'a/b', 500, now, true);
  assert.equal(starsAt(s.repos['a/b'].pts, now - 6 * D), 200);
  assert.deepEqual(gain(s, 'a/b', { stars: 500, created: '1970-01-01' }, now, 7), { gain: 325, partial: false });
  assert.equal(gain(s, 'a/b', { stars: 500, created: '1970-01-01' }, now, 30).partial, true);
  assert.deepEqual(gain(s, 'a/b', { stars: 500, created: new Date(now - D).toISOString() }, now, 7), { gain: 500, partial: false });
  prune(s, now);
  assert.equal(s.repos['a/b'].pts.length, 3);
});

test('safety', () => {
  assert.equal(isBlocked({ id: 'x/undress-ai', desc: '', topics: [] }), true);
  assert.equal(isBlocked({ id: 'x/sextant', desc: 'Navigation', topics: [] }), false);
  assert.equal(isBlocked({ id: 'x/y', desc: 'A modern terminal', topics: ['rust'] }), false);
});
