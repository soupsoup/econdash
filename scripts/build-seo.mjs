// Runs after `vite build`. Gives crawlers real files where the SPA used to answer
// every path with the same empty shell:
//   - dist/sitemap.xml listing the home page, section pages, indicators and posts
//   - dist/<route>/index.html for each of those pages, with its own title,
//     description, canonical URL, Open Graph tags, JSON-LD and readable text
//     inside #root (React replaces that text when the app starts)
// nginx serves them via `try_files $uri $uri/index.html /index.html`.
// Posts come from the site's PostgREST; if it can't be reached the build still
// succeeds and the sitemap simply leaves posts out.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const SITE = 'https://theeconomy.net';
const NAME = 'The Economy';
const IMAGE = `${SITE}/attached_assets/america-econ-logo.png`;

const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const clip = (s = '', n = 160) => { const t = String(s).replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : t; };
const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c');

// Indicators: read id, name, description, frequency and sourceUrl from src/data/indicators.ts.
function readIndicators() {
  const src = readFileSync(join(ROOT, 'src/data/indicators.ts'), 'utf8');
  const out = [];
  for (const block of src.split(/\n\s*\{\s*\n/).slice(1)) {
    const get = (k) => (block.match(new RegExp(`\\b${k}:\\s*'((?:[^'\\\\]|\\\\.)*)'`)) || [])[1]?.replace(/\\'/g, "'");
    const id = get('id');
    if (id && get('name')) out.push({ id, name: get('name'), description: get('description') || '', frequency: get('frequency') || '', sourceUrl: get('sourceUrl') || '' });
  }
  return out;
}

async function readPosts() {
  const bases = [process.env.SEO_POSTGREST_URL || 'http://127.0.0.1:54392', process.env.VITE_SUPABASE_URL && `${process.env.VITE_SUPABASE_URL.replace(/\/$/, '')}/rest/v1`].filter(Boolean);
  const key = process.env.VITE_SUPABASE_ANON_KEY;
  for (const base of bases) {
    try {
      const res = await fetch(`${base}/posts?select=id,title,summary,content,author,created_at,updated_at,image_url&order=created_at.desc`, {
        headers: key ? { apikey: key, Authorization: `Bearer ${key}` } : {},
        signal: AbortSignal.timeout(10000),
      });
      if (res.ok) return await res.json();
    } catch { /* try the next address */ }
  }
  console.warn('build-seo: posts unavailable, sitemap leaves them out');
  return [];
}

const template = readFileSync(join(DIST, 'index.html'), 'utf8');

function page({ path, title, description, type = 'website', jsonld, body, image = IMAGE }) {
  const url = `${SITE}${path}`;
  const head = `<!--seo:start-->
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(description)}" />
    <link rel="canonical" href="${esc(url)}" />
    <meta property="og:type" content="${type}" />
    <meta property="og:site_name" content="${NAME}" />
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${esc(description)}" />
    <meta property="og:url" content="${esc(url)}" />
    <meta property="og:image" content="${esc(image)}" />
    <meta name="twitter:card" content="summary" />
    <script type="application/ld+json">${json(jsonld)}</script>
    <!--seo:end-->`;
  const html = template
    .replace(/<!--seo:start-->[\s\S]*?<!--seo:end-->/, head)
    .replace(/<!--content:start-->[\s\S]*?<!--content:end-->/, `<!--content:start-->\n      <main>${body}</main>\n      <!--content:end-->`);
  if (path !== '/') {
    const file = join(DIST, path, 'index.html');
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, html);
  }
  return url;
}

const breadcrumb = (items) => ({ '@type': 'BreadcrumbList', itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${SITE}${path}` })) });

const indicators = readIndicators();
const posts = await readPosts();
const urls = [{ loc: `${SITE}/`, changefreq: 'daily', priority: '1.0' }];

const nav = `<p><a href="/">Dashboard</a> · <a href="/posts">Analysis and news</a> · <a href="/administrations">Compare administrations</a></p>`;

urls.push({ loc: page({
  path: '/administrations',
  title: 'Compare Administrations | The Economy',
  description: 'How unemployment, inflation, GDP growth, jobs and other U.S. indicators moved under each presidential administration.',
  jsonld: { '@context': 'https://schema.org', '@type': 'WebPage', name: 'Compare Administrations', url: `${SITE}/administrations`, ...breadcrumb([['The Economy', '/'], ['Compare Administrations', '/administrations']]) },
  body: `<h1>Compare administrations</h1><p>How key U.S. economic indicators moved under each presidential administration.</p><ul>${indicators.map((i) => `<li><a href="/indicator/${esc(i.id)}">${esc(i.name)}</a></li>`).join('')}</ul>${nav}`,
}), changefreq: 'weekly', priority: '0.8' });

urls.push({ loc: page({
  path: '/posts',
  title: 'Analysis and News | The Economy',
  description: 'Short analysis of U.S. economic data, tariffs, the Federal Reserve and markets.',
  jsonld: { '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Analysis and News', url: `${SITE}/posts` },
  body: `<h1>Analysis and news</h1><ul>${posts.map((p) => `<li><a href="/post/${esc(p.id)}">${esc(p.title)}</a></li>`).join('')}</ul>${nav}`,
}), changefreq: 'weekly', priority: '0.7' });

for (const ind of indicators) {
  const description = clip(`${ind.name}: ${ind.description}. Charted over time and compared across presidential administrations.`);
  urls.push({ loc: page({
    path: `/indicator/${ind.id}`,
    title: `${ind.name} | The Economy`,
    description,
    jsonld: {
      '@context': 'https://schema.org', '@type': 'Dataset', name: ind.name, description: ind.description,
      url: `${SITE}/indicator/${ind.id}`, isAccessibleForFree: true,
      ...(ind.sourceUrl ? { isBasedOn: ind.sourceUrl } : {}),
      creator: { '@type': 'Person', name: 'Anthony DeRosa' },
    },
    body: `<h1>${esc(ind.name)}</h1><p>${esc(ind.description)}.</p>${ind.frequency ? `<p>Updated ${esc(ind.frequency)}.</p>` : ''}${ind.sourceUrl ? `<p>Source: <a href="${esc(ind.sourceUrl)}">${esc(new URL(ind.sourceUrl).hostname)}</a></p>` : ''}${nav}`,
  }), changefreq: ind.frequency === 'weekly' ? 'weekly' : 'monthly', priority: '0.8' });
}

for (const p of posts) {
  const description = clip(p.summary || p.content);
  const paragraphs = String(p.content || '').split(/\n{2,}/).map((t) => t.trim()).filter(Boolean).map((t) => `<p>${esc(t)}</p>`).join('');
  urls.push({ loc: page({
    path: `/post/${p.id}`,
    title: `${p.title} | The Economy`,
    description,
    type: 'article',
    image: p.image_url || IMAGE,
    jsonld: {
      '@context': 'https://schema.org', '@type': 'NewsArticle', headline: clip(p.title, 110), description,
      datePublished: p.created_at, dateModified: p.updated_at || p.created_at,
      author: { '@type': 'Person', name: p.author || 'The Economy' },
      publisher: { '@type': 'Organization', name: NAME, logo: { '@type': 'ImageObject', url: IMAGE } },
      mainEntityOfPage: `${SITE}/post/${p.id}`, ...(p.image_url ? { image: p.image_url } : {}),
    },
    body: `<article><h1>${esc(p.title)}</h1><p>${esc(p.author || '')} · ${esc(String(p.created_at).slice(0, 10))}</p>${paragraphs}</article>${nav}`,
  }), lastmod: String(p.updated_at || p.created_at).slice(0, 10), changefreq: 'yearly', priority: '0.5' });
}

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${esc(u.loc)}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}<changefreq>${u.changefreq}</changefreq><priority>${u.priority}</priority></url>`).join('\n')}
</urlset>
`;
writeFileSync(join(DIST, 'sitemap.xml'), sitemap);
console.log(`build-seo: ${urls.length} URLs (${indicators.length} indicators, ${posts.length} posts)`);
