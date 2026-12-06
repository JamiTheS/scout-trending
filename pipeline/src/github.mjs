// Accès à GitHub : page Trending (HTML), API GraphQL (avec jeton), API REST (repli sans jeton).
const TOKEN = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || '';
const UA = 'scout-trending-pipeline';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function http(url, opts = {}, tries = 3) {
  let last;
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url, { ...opts, headers: { 'User-Agent': UA, ...(opts.headers || {}) } });
      if (res.status >= 500 || res.status === 429) throw new Error(`HTTP ${res.status} ${url}`);
      return res;
    } catch (e) {
      last = e;
      await sleep(1500 * (i + 1));
    }
  }
  throw last;
}

function api(path, accept = 'application/vnd.github+json') {
  const headers = { Accept: accept, 'X-GitHub-Api-Version': '2022-11-28' };
  if (TOKEN) headers.Authorization = `Bearer ${TOKEN}`;
  return http(`https://api.github.com${path}`, { headers });
}

const PERIOD_PARAM = { day: 'daily', week: 'weekly', month: 'monthly' };

/** Lit la page Trending. Renvoie [{id, gain}] ou [] si la page a changé ou est inaccessible. */
export async function scrapeTrending(period) {
  // Test local : TRENDING_HTML_DIR=dossier contenant day.html, week.html, month.html
  if (process.env.TRENDING_HTML_DIR) {
    const { readFile } = await import('node:fs/promises');
    return parseTrending(await readFile(`${process.env.TRENDING_HTML_DIR}/${period}.html`, 'utf8').catch(() => ''));
  }
  try {
    const res = await http(`https://github.com/trending?since=${PERIOD_PARAM[period]}`, {
      headers: { Accept: 'text/html', 'Accept-Language': 'en-US' },
    });
    if (!res.ok) return [];
    return parseTrending(await res.text());
  } catch {
    return [];
  }
}

const decode = (t) =>
  t.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, ' ').trim();
const num = (t) => (t ? Number(t.replace(/,/g, '')) : 0);

/** Repos de la page Trending, avec les infos visibles sur la page (secours si l'API ne répond pas). */
export function parseTrending(html) {
  const out = [];
  const articles = html.split(/<article[^>]*class="[^"]*Box-row[^"]*"[^>]*>/).slice(1);
  for (const a of articles) {
    const h2 = a.match(/<h2[\s\S]*?href="\/([\w.-]+\/[\w.-]+)"/);
    if (!h2) continue;
    const id = h2[1];
    const g = a.match(/([\d,]+)\s+stars?\s+(today|this week|this month)/);
    const desc = a.match(/<p[^>]*class="[^"]*col-9[^"]*"[^>]*>([\s\S]*?)<\/p>/);
    const lang = a.match(/itemprop="programmingLanguage">([^<]+)</);
    const stars = a.match(/\/stargazers"[\s\S]*?<\/svg>\s*([\d,]+)/);
    const forks = a.match(/\/forks"[\s\S]*?<\/svg>\s*([\d,]+)/);
    out.push({
      id,
      gain: g ? num(g[1]) : 0,
      page: { id, desc: desc ? decode(desc[1]) : '', lang: lang ? lang[1].trim() : null, stars: stars ? num(stars[1]) : 0, forks: forks ? num(forks[1]) : 0, topics: [], created: null, pushed: null, license: null, homepage: null, avatar: `https://github.com/${id.split('/')[0]}.png?size=96`, archived: false, fork: false },
    });
  }
  return out;
}

function fromRest(r) {
  return {
    id: r.full_name,
    desc: r.description || '',
    lang: r.language || null,
    stars: r.stargazers_count,
    forks: r.forks_count,
    topics: (r.topics || []).slice(0, 6),
    created: r.created_at,
    pushed: r.pushed_at,
    license: r.license?.spdx_id && r.license.spdx_id !== 'NOASSERTION' ? r.license.spdx_id : null,
    homepage: r.homepage || null,
    avatar: r.owner?.avatar_url || null,
    archived: !!r.archived,
    fork: !!r.fork,
  };
}

const GQL_FIELDS = `nameWithOwner description stargazerCount forkCount createdAt pushedAt homepageUrl isArchived isFork
  primaryLanguage { name } licenseInfo { spdxId } owner { avatarUrl }
  repositoryTopics(first: 6) { nodes { topic { name } } }`;

function fromGql(r) {
  return {
    id: r.nameWithOwner,
    desc: r.description || '',
    lang: r.primaryLanguage?.name || null,
    stars: r.stargazerCount,
    forks: r.forkCount,
    topics: (r.repositoryTopics?.nodes || []).map((n) => n.topic.name),
    created: r.createdAt,
    pushed: r.pushedAt,
    license: r.licenseInfo?.spdxId && r.licenseInfo.spdxId !== 'NOASSERTION' ? r.licenseInfo.spdxId : null,
    homepage: r.homepageUrl || null,
    avatar: r.owner?.avatarUrl || null,
    archived: r.isArchived,
    fork: r.isFork,
  };
}

/** Détails de nombreux repos. GraphQL par lots de 50 si un jeton existe, sinon REST un par un. */
export async function fetchRepos(ids) {
  const out = new Map();
  if (TOKEN) {
    for (let i = 0; i < ids.length; i += 50) {
      const chunk = ids.slice(i, i + 50);
      const q = chunk
        .map((id, k) => {
          const [owner, name] = id.split('/');
          return `r${k}: repository(owner: ${JSON.stringify(owner)}, name: ${JSON.stringify(name)}) { ${GQL_FIELDS} }`;
        })
        .join('\n');
      const res = await http('https://api.github.com/graphql', {
        method: 'POST',
        headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: `query { ${q} }` }),
      });
      const j = await res.json().catch(() => ({}));
      chunk.forEach((id, k) => {
        const r = j.data?.[`r${k}`];
        if (r) out.set(id, fromGql(r));
      });
    }
  } else {
    for (const id of ids) {
      const res = await api(`/repos/${id}`);
      if (res.ok) out.set(id, fromRest(await res.json()));
      else if (res.status === 403) break; // quota anonyme épuisé
    }
  }
  return out;
}

/** Comptes GitHub les plus suivis (pour le radar « étoilé par des devs influents »). */
export async function topDevelopers(pages = 3) {
  const out = [];
  for (let page = 1; page <= pages; page++) {
    const res = await api(`/search/users?q=${encodeURIComponent('followers:>3000 type:user repos:>5')}&sort=followers&order=desc&per_page=100&page=${page}`);
    if (!res.ok) break;
    const j = await res.json();
    out.push(...(j.items || []).map((u) => u.login));
  }
  return out;
}

/** Dernières étoiles données par un compte : [{id, at}] */
export async function recentStars(login, perPage = 30) {
  try {
    const res = await api(`/users/${login}/starred?per_page=${perPage}&sort=created&direction=desc`, 'application/vnd.github.star+json');
    if (!res.ok) return [];
    const j = await res.json();
    return j.map((s) => ({ id: s.repo.full_name, at: Date.parse(s.starred_at), owner: s.repo.owner?.login }));
  } catch {
    return [];
  }
}

/** README brut (texte), tronqué. */
export async function fetchReadme(id, maxChars = 6000) {
  try {
    const res = await api(`/repos/${id}/readme`, 'application/vnd.github.raw+json');
    if (!res.ok) return '';
    return (await res.text()).slice(0, maxChars);
  } catch {
    return '';
  }
}

export const hasToken = () => !!TOKEN;
