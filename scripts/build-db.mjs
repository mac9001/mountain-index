// Builds db/mountains.sqlite (foreign keys enforced) and src/data/mountains.json from db/seed/*.csv.
import { mkdirSync, readFileSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));

function parseCsv(text) {
  const rows = [];
  let row = [], cell = '', q = false;
  const s = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (q) {
      if (ch === '"' && s[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') q = false;
      else cell += ch;
    } else if (ch === '"') q = true;
    else if (ch === ',') { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && s[i + 1] === '\n') i++;
      row.push(cell); cell = '';
      if (row.some((v) => v !== '')) rows.push(row);
      row = [];
    } else cell += ch;
  }
  if (cell !== '' || row.length) {
    row.push(cell);
    if (row.some((v) => v !== '')) rows.push(row);
  }
  const head = rows.shift() ?? [];
  return rows.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ''])));
}

const seed = (name) => parseCsv(readFileSync(`${root}db/seed/${name}.csv`, 'utf8'));
const dbPath = `${root}db/mountains.sqlite`;
if (existsSync(dbPath)) rmSync(dbPath);

const db = new DatabaseSync(dbPath);
db.exec(`
PRAGMA foreign_keys = ON;
CREATE TABLE continents (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL,
  description TEXT NOT NULL
);
CREATE TABLE origins (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL,
  description TEXT NOT NULL
);
CREATE TABLE countries (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  iso2 TEXT NOT NULL UNIQUE,
  continent_id TEXT NOT NULL REFERENCES continents(id)
);
CREATE TABLE ranges (
  rank INTEGER PRIMARY KEY,
  id TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  continent_id TEXT NOT NULL REFERENCES continents(id),
  origin_id TEXT NOT NULL REFERENCES origins(id),
  parent_system TEXT NOT NULL,
  length_km INTEGER NOT NULL CHECK (length_km > 0),
  max_width_km INTEGER NOT NULL CHECK (max_width_km > 0),
  highest_peak_name TEXT NOT NULL,
  highest_peak_m INTEGER NOT NULL CHECK (highest_peak_m > 0),
  lat REAL NOT NULL CHECK (lat BETWEEN -90 AND 90),
  lon REAL NOT NULL CHECK (lon BETWEEN -180 AND 180),
  bbox_w REAL NOT NULL,
  bbox_s REAL NOT NULL,
  bbox_e REAL NOT NULL,
  bbox_n REAL NOT NULL,
  age_display TEXT NOT NULL,
  summary TEXT NOT NULL,
  geology_note TEXT NOT NULL,
  wikipedia_slug TEXT NOT NULL
);
CREATE TABLE range_countries (
  range_id TEXT NOT NULL REFERENCES ranges(id),
  country_id TEXT NOT NULL REFERENCES countries(id),
  PRIMARY KEY (range_id, country_id)
);
CREATE TABLE range_peaks (
  range_id TEXT NOT NULL REFERENCES ranges(id),
  rank_in_range INTEGER NOT NULL,
  name TEXT NOT NULL,
  elevation_m INTEGER NOT NULL CHECK (elevation_m > 0),
  prominence_m INTEGER,
  lat REAL NOT NULL CHECK (lat BETWEEN -90 AND 90),
  lon REAL NOT NULL CHECK (lon BETWEEN -180 AND 180),
  country_id TEXT NOT NULL REFERENCES countries(id),
  is_volcano INTEGER NOT NULL CHECK (is_volcano IN (0, 1)),
  first_ascent_year INTEGER,
  PRIMARY KEY (range_id, rank_in_range)
);
CREATE TABLE range_crosslinks (
  range_id TEXT NOT NULL REFERENCES ranges(id),
  target_site TEXT NOT NULL CHECK (target_site IN ('volcano', 'landmark', 'waterfall')),
  target_slug TEXT NOT NULL,
  target_name TEXT NOT NULL,
  relation_note TEXT NOT NULL,
  PRIMARY KEY (range_id, target_site, target_slug)
);
CREATE TABLE subranges (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  parent_range_id TEXT NOT NULL REFERENCES ranges(id),
  continent_id TEXT NOT NULL REFERENCES continents(id),
  highest_peak_name TEXT NOT NULL,
  highest_peak_m INTEGER NOT NULL CHECK (highest_peak_m > 0),
  length_km INTEGER NOT NULL CHECK (length_km > 0),
  lat REAL NOT NULL CHECK (lat BETWEEN -90 AND 90),
  lon REAL NOT NULL CHECK (lon BETWEEN -180 AND 180),
  bbox_w REAL NOT NULL,
  bbox_s REAL NOT NULL,
  bbox_e REAL NOT NULL,
  bbox_n REAL NOT NULL,
  summary TEXT NOT NULL,
  geology_note TEXT NOT NULL,
  highlights TEXT NOT NULL,
  wikipedia_slug TEXT NOT NULL
);
`);

const tables = ['continents', 'origins', 'countries', 'ranges', 'range_countries', 'range_peaks', 'range_crosslinks', 'subranges'];
db.exec('BEGIN');
for (const table of tables) {
  const rows = seed(table);
  if (!rows.length) continue;
  const cols = Object.keys(rows[0]);
  const stmt = db.prepare(`INSERT INTO ${table} (${cols.join(',')}) VALUES (${cols.map(() => '?').join(',')})`);
  rows.forEach((row, i) => {
    try {
      stmt.run(...cols.map((c) => (row[c] === '' ? null : row[c])));
    } catch (err) {
      throw new Error(`db/seed/${table}.csv row ${i + 2}: ${err.message}\n${JSON.stringify(row)}`);
    }
  });
}
db.exec('COMMIT');

const all = (sql) => db.prepare(sql).all();
const continents = all('SELECT * FROM continents ORDER BY sort_order');
const origins = all('SELECT * FROM origins ORDER BY sort_order');
const countries = all('SELECT * FROM countries ORDER BY name');
const countryById = new Map(countries.map((c) => [c.id, c]));
const rangeRows = all('SELECT * FROM ranges ORDER BY rank');
const rcRows = all('SELECT * FROM range_countries');
const peakRows = all('SELECT * FROM range_peaks ORDER BY range_id, rank_in_range');
const crossRows = all('SELECT * FROM range_crosslinks ORDER BY range_id, target_site, target_name');
const subrangeRows = all('SELECT * FROM subranges ORDER BY highest_peak_m DESC, name ASC');

const byElev = [...rangeRows].sort((a, b) => b.highest_peak_m - a.highest_peak_m || a.rank - b.rank);
const elevRank = new Map(byElev.map((r, i) => [r.id, i + 1]));
const byLen = [...rangeRows].sort((a, b) => b.length_km - a.length_km || a.rank - b.rank);
const lenRank = new Map(byLen.map((r, i) => [r.id, i + 1]));

const ranges = rangeRows.map((r) => {
  const countryIds = rcRows.filter((x) => x.range_id === r.id).map((x) => x.country_id);
  const peaks = peakRows
    .filter((p) => p.range_id === r.id)
    .map((p) => ({
      rank_in_range: p.rank_in_range,
      name: p.name,
      elevation_m: p.elevation_m,
      prominence_m: p.prominence_m,
      lat: p.lat,
      lon: p.lon,
      country_id: p.country_id,
      country_name: countryById.get(p.country_id)?.name ?? p.country_id,
      is_volcano: Boolean(p.is_volcano),
      first_ascent_year: p.first_ascent_year,
    }));
  const crosslinks = crossRows
    .filter((c) => c.range_id === r.id)
    .map((c) => ({
      target_site: c.target_site,
      target_slug: c.target_slug,
      target_name: c.target_name,
      relation_note: c.relation_note,
    }));
  return {
    ...r,
    elevation_rank: elevRank.get(r.id),
    length_rank: lenRank.get(r.id),
    countries: countryIds.map((cid) => ({
      id: cid,
      name: countryById.get(cid)?.name ?? cid,
      iso2: countryById.get(cid)?.iso2 ?? cid.toUpperCase(),
    })),
    peaks,
    crosslinks,
    subrange_ids: subrangeRows.filter((s) => s.parent_range_id === r.id).map((s) => s.id),
  };
});

const dataset = {
  generatedAt: new Date().toISOString(),
  counts: {
    ranges: ranges.length,
    subranges: subrangeRows.length,
    continents: continents.length,
    origins: origins.length,
    countries: countries.length,
    peaks: peakRows.length,
    crosslinks: crossRows.length,
  },
  continents,
  origins,
  countries,
  ranges,
  subranges: subrangeRows,
};

mkdirSync(`${root}src/data`, { recursive: true });
writeFileSync(`${root}src/data/mountains.json`, JSON.stringify(dataset, null, 2), 'utf8');
db.close();
console.log(`Built db/mountains.sqlite and src/data/mountains.json: ${ranges.length} ranges across ${continents.length} continents, ${peakRows.length} peaks, ${crossRows.length} crosslinks.`);
