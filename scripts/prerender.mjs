import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const SSR_OUT = path.join(ROOT, 'dist-ssr');
const SITE_URL = (process.env.SITE_URL || 'https://mountainindex.mainindex.fun').replace(/\/$/, '');
const GTM_ID = process.env.GTM_ID || '';
const GA_ID = process.env.GA_ID || '';
const ADSENSE_CLIENT = process.env.ADSENSE_CLIENT || '';

function headExtra() {
  const out = [];
  if (GTM_ID) {
    out.push(`<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM_ID}');</script>`);
  }
  if (GA_ID) {
    out.push(`<script async src="https://www.googletagmanager.com/gtag/js?id=${GA_ID}"></script>`);
    out.push(`<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}');</script>`);
  }
  if (ADSENSE_CLIENT) {
    out.push(`<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}" crossorigin="anonymous"></script>`);
  }
  return out.join('\n    ');
}

const BODY_EXTRA = GTM_ID
  ? `<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${GTM_ID}" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>`
  : '';

const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'mountains.json'), 'utf8'));

await build({
  build: {
    ssr: 'src/entry-server.tsx',
    outDir: 'dist-ssr',
    emptyOutDir: true,
  },
  logLevel: 'silent',
});

const entryUrl = pathToFileURL(path.join(SSR_OUT, 'entry-server.js')).href;
const { render } = await import(entryUrl);
const template = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');

function escapeHtml(s) {
  return String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function writeRoute(routePath, title, description, extra = {}) {
  const appHtml = render(routePath);
  const canonical = `${SITE_URL}${routePath}`;
  let html = template.replace('<!--app-html-->', appHtml);
  const meta = [
    `<meta property="og:title" content="${escapeHtml(title)}" />`,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
    `<meta property="og:url" content="${escapeHtml(canonical)}" />`,
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
  ];
  if (extra.jsonLd) {
    meta.push(`<script type="application/ld+json">${JSON.stringify(extra.jsonLd).replaceAll('<', '\\u003c')}</script>`);
  }
  html = html.replace('<!--head-extra-->', [...meta, headExtra()].filter(Boolean).join('\n    '));
  html = html.replace('<!--body-extra-->', BODY_EXTRA);
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/,
    `<meta name="description" content="${escapeHtml(description)}" />\n    <link rel="canonical" href="${escapeHtml(canonical)}" />`
  );
  const rel = routePath === '/' ? 'index.html' : path.join(routePath.slice(1), 'index.html');
  const outPath = path.join(DIST, rel);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, html, 'utf8');
}

const continentsMap = new Map(data.continents.map((c) => [c.id, c]));
const originsMap = new Map(data.origins.map((o) => [o.id, o]));
const rangesMap = new Map(data.ranges.map((r) => [r.id, r]));

const routes = [
  {
    path: '/',
    title: 'Mountain Index — World Mountain Ranges Atlas & Elevation Comparer',
    description: `Explore ${data.counts.ranges} major mountain ranges across all seven continents with Natural Earth maps, ${data.counts.peaks} signature peaks, and true-scale elevation comparison.`,
  },
  {
    path: '/ranges/',
    title: 'All Mountain Ranges — Mountain Index',
    description: `Browse and filter ${data.counts.ranges} major mountain ranges by continent, geologic origin, peak elevation, and total length.`,
  },
  {
    path: '/subranges/',
    title: 'Mountain Sub-Ranges & Massifs — Mountain Index',
    description: `Explore ${data.counts.subranges} major mountain sub-ranges and massifs across all seven continents, linked to their parent mountain systems.`,
  },
  {
    path: '/compare/',
    title: 'Compare Mountain Ranges — Mountain Index',
    description: 'Side-by-side true-scale elevation and length comparison for the world’s major mountain ranges.',
  },
  {
    path: '/about/',
    title: 'About Mountain Index — Sources & Phase 1 Method',
    description: 'How Mountain Index compiles its normalized Phase 1 mountain range atlas across all seven continents.',
  },
  {
    path: '/contact/',
    title: 'Contact Mountain Index',
    description: 'Report an elevation correction or suggest a peak or range for Mountain Index.',
  },
  {
    path: '/privacy/',
    title: 'Privacy Policy — Mountain Index',
    description: 'Privacy Policy for Mountain Index.',
  },
  {
    path: '/terms/',
    title: 'Terms of Use — Mountain Index',
    description: 'Terms of Use for Mountain Index.',
  },
];

for (const c of data.continents) {
  routes.push({
    path: `/continents/${c.id}/`,
    title: `${c.name} Mountain Ranges — Mountain Index`,
    description: c.description,
  });
}

for (const o of data.origins) {
  routes.push({
    path: `/origins/${o.id}/`,
    title: `${o.name} — Mountain Index`,
    description: o.description,
  });
}

for (const r of data.ranges) {
  const continent = continentsMap.get(r.continent_id);
  const origin = originsMap.get(r.origin_id);
  const countryNames = r.countries.map((c) => c.name).join(', ');
  const faqEntities = [
    {
      '@type': 'Question',
      name: `What is the highest peak in the ${r.name}?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: `${r.highest_peak_name} is the highest peak in the ${r.name}, reaching ${r.highest_peak_m.toLocaleString('en-US')} m (${Math.round(r.highest_peak_m * 3.28084).toLocaleString('en-US')} ft).`,
      },
    },
    {
      '@type': 'Question',
      name: `How long is the ${r.name}?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: `The ${r.name} spans roughly ${r.length_km.toLocaleString('en-US')} km (${Math.round(r.length_km * 0.621371).toLocaleString('en-US')} mi), ranking #${r.length_rank} by length in Mountain Index.`,
      },
    },
    {
      '@type': 'Question',
      name: `Which countries does the ${r.name} span?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: `Located in ${continent?.name ?? r.continent_id}, the ${r.name} spans ${countryNames}.`,
      },
    },
    {
      '@type': 'Question',
      name: `How were the ${r.name} formed?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: `${origin?.name ?? r.origin_id} (${r.age_display}). ${r.geology_note}`,
      },
    },
  ];
  const breadcrumbItems = [
    { '@type': 'ListItem', position: 1, name: 'Mountain Index', item: `${SITE_URL}/` },
    { '@type': 'ListItem', position: 2, name: continent?.name ?? r.continent_id, item: `${SITE_URL}/continents/${r.continent_id}/` },
    { '@type': 'ListItem', position: 3, name: origin?.name ?? r.origin_id, item: `${SITE_URL}/origins/${r.origin_id}/` },
    { '@type': 'ListItem', position: 4, name: r.name, item: `${SITE_URL}/ranges/${r.id}/` },
  ];

  routes.push({
    path: `/ranges/${r.id}/`,
    title: `${r.name} — Highest Peak, Map, Length & Geology | Mountain Index`,
    description: `${r.name} (${continent?.name ?? r.continent_id}): highest peak ${r.highest_peak_name} (${r.highest_peak_m.toLocaleString('en-US')} m), ${r.length_km.toLocaleString('en-US')} km long. ${r.summary}`.slice(0, 160),
    extra: {
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Place',
            name: r.name,
            description: r.summary,
            url: `${SITE_URL}/ranges/${r.id}/`,
            geo: {
              '@type': 'GeoCoordinates',
              latitude: r.lat,
              longitude: r.lon,
              elevation: r.highest_peak_m,
            },
            sameAs: r.wikipedia_slug ? [`https://en.wikipedia.org/wiki/${r.wikipedia_slug}`] : undefined,
          },
          {
            '@type': 'FAQPage',
            mainEntity: faqEntities,
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: breadcrumbItems,
          },
        ],
      },
    },
  });
}

for (const s of data.subranges || []) {
  const parent = rangesMap.get(s.parent_range_id);
  const continent = continentsMap.get(s.continent_id);
  const breadcrumbItems = [
    { '@type': 'ListItem', position: 1, name: 'Mountain Index', item: `${SITE_URL}/` },
    { '@type': 'ListItem', position: 2, name: 'Sub-Ranges', item: `${SITE_URL}/subranges/` },
    ...(parent ? [{ '@type': 'ListItem', position: 3, name: parent.name, item: `${SITE_URL}/ranges/${parent.id}/` }] : []),
    { '@type': 'ListItem', position: parent ? 4 : 3, name: s.name, item: `${SITE_URL}/subranges/${s.id}/` },
  ];
  routes.push({
    path: `/subranges/${s.id}/`,
    title: `${s.name} (${parent?.name ?? s.parent_range_id}) — Peaks & Geology | Mountain Index`,
    description: `${s.name}, a sub-range of the ${parent?.name ?? s.parent_range_id}: highest peak ${s.highest_peak_name} (${s.highest_peak_m.toLocaleString('en-US')} m). ${s.summary}`.slice(0, 160),
    extra: {
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Place',
            name: s.name,
            description: s.summary,
            url: `${SITE_URL}/subranges/${s.id}/`,
            geo: {
              '@type': 'GeoCoordinates',
              latitude: s.lat,
              longitude: s.lon,
              elevation: s.highest_peak_m,
            },
            sameAs: s.wikipedia_slug ? [`https://en.wikipedia.org/wiki/${s.wikipedia_slug}`] : undefined,
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: breadcrumbItems,
          },
        ],
      },
    },
  });
}

for (const r of routes) {
  writeRoute(r.path, r.title, r.description, r.extra);
}

fs.copyFileSync(path.join(DIST, 'index.html'), path.join(DIST, '404.html'));
fs.writeFileSync(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml\n`, 'utf8');
const sitemapUrls = routes.map((r) => `  <url><loc>${escapeHtml(`${SITE_URL}${r.path}`)}</loc></url>`).join('\n');
fs.writeFileSync(
  path.join(DIST, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls}\n</urlset>\n`,
  'utf8'
);

fs.rmSync(SSR_OUT, { recursive: true, force: true });
console.log(`Prerendered ${routes.length} routes + sitemap.xml + robots.txt + 404.html.`);
