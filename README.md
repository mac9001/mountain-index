# Mountain Index

An open, normalized atlas of the world's major mountain ranges and signature peaks — built Phase 1 **range pages first** across all seven continents, with Natural Earth `d3-geo` range maps, true-scale elevation & length comparison, geological context, and cross-links to Volcano Index, Landmark Index, and Waterfall Index.

Part of the [mainindex.fun](https://mainindex.fun) network.

## Commands
- `npm run db` — rebuild `db/mountains.sqlite` and `src/data/mountains.json` from `db/seed/*.csv`
- `npm run dev` — start Vite dev server
- `npm run typecheck` — run TypeScript type checks
- `npm run lint` — run `oxlint`
- `npm test` — run Vitest dataset tests
- `npm run build` — build client bundle + SSR prerender all routes, `sitemap.xml`, `robots.txt`, and `404.html`

## Env vars (optional, build-time)
`SITE_URL`, `GTM_ID`, `GA_ID`, `ADSENSE_CLIENT`, `VITE_CONTACT_EMAIL`, `VITE_VOLCANO_SITE_URL`, `VITE_LANDMARK_SITE_URL`, `VITE_WATERFALL_SITE_URL`.

Code MIT.
