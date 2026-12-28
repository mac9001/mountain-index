# AGENTS.md: Mountain Index

Rules for any agent (Claude, Gemini, other). Shared project knowledge, pipelines and tool gotchas live in **https://github.com/mac9001/agent-code** (start with its `AGENTS.md`, then `docs/sites/`). This file holds only what is specific to this repo.

## Working rules
- One open PR per repo: add to it instead of opening new ones, push rarely (every push triggers a build). Tell Maciej when the batch is ready; do not merge unless he says so.
- No secrets in git. Ask before spending credits, posting socially, or changing domains/DNS.
- No baked-in words in AI images (English names only); dark backgrounds; check AI output by eye.

## This repo
Normalized mountain ranges & peaks atlas, Vite + React + TS + `d3-geo`/`topojson-client`/`world-atlas`, on Cloudflare Workers static assets (`wrangler.jsonc`, `previews: {}`). Domain TBD (`mountainindex.fun` vs `mountain.mainindex.fun`). Hub id `mountains`.

## Commands
`npm run db`, `dev`, `typecheck`, `lint`, `test`, `build`. Per-route OG/JSON-LD (`Place`, `FAQPage`, `BreadcrumbList`) is generated in `scripts/prerender.mjs`.

## Phase 1 Scope
- **28 mountain ranges** across all 7 continents (`db/seed/ranges.csv`), transboundary countries (`range_countries.csv`), **3–5 signature peaks per range** (`range_peaks.csv`), and cross-links to Volcano Index, Landmark Index, and Waterfall Index (`range_crosslinks.csv`).
- Phase 2 expands `range_peaks.csv` into individual mountain peak pages.

## Env
Build-time env: `SITE_URL`, `GTM_ID`, `GA_ID`, `ADSENSE_CLIENT`, `VITE_CONTACT_EMAIL`, `VITE_VOLCANO_SITE_URL`, `VITE_LANDMARK_SITE_URL`, `VITE_WATERFALL_SITE_URL`. About, Contact, Privacy, and Terms pages exist for AdSense.
