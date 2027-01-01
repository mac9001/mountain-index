import rawData from './mountains.json';
import type { Continent, CrosslinkSite, MountainRange, MountainsDataset, Origin, Subrange } from '../types';

export const dataset = rawData as MountainsDataset;

export const continentsMap = new Map<string, Continent>(dataset.continents.map((c) => [c.id, c]));
export const originsMap = new Map<string, Origin>(dataset.origins.map((o) => [o.id, o]));
export const rangesMap = new Map<string, MountainRange>(dataset.ranges.map((r) => [r.id, r]));
export const subrangesMap = new Map<string, Subrange>((dataset.subranges ?? []).map((s) => [s.id, s]));

export const VOLCANO_SITE_URL = (
  import.meta.env.VITE_VOLCANO_SITE_URL ?? 'https://volcanoindex.mainindex.fun'
).replace(/\/$/, '');

export const LANDMARK_SITE_URL = (
  import.meta.env.VITE_LANDMARK_SITE_URL ?? 'https://landmarkindex.mainindex.fun'
).replace(/\/$/, '');

export const WATERFALL_SITE_URL = (
  import.meta.env.VITE_WATERFALL_SITE_URL ?? 'https://www.waterfallindex.fun'
).replace(/\/$/, '');

export function getCrosslinkUrl(site: CrosslinkSite, slug: string): string {
  if (site === 'volcano') return `${VOLCANO_SITE_URL}/volcanoes/${slug}/`;
  if (site === 'landmark') return `${LANDMARK_SITE_URL}/landmarks/${slug}/`;
  return `${WATERFALL_SITE_URL}/falls/${slug}/`;
}

export function getCrosslinkSiteLabel(site: CrosslinkSite): string {
  if (site === 'volcano') return 'Volcano Index';
  if (site === 'landmark') return 'Landmark Index';
  return 'Waterfall Index';
}

export function formatElevation(meters: number | null): string {
  if (meters == null || !Number.isFinite(meters)) return '—';
  const feet = Math.round(meters * 3.28084);
  return `${meters.toLocaleString('en-US')} m (${feet.toLocaleString('en-US')} ft)`;
}

export function formatLength(km: number | null): string {
  if (km == null || !Number.isFinite(km)) return '—';
  const miles = Math.round(km * 0.621371);
  return `${km.toLocaleString('en-US')} km (${miles.toLocaleString('en-US')} mi)`;
}

export function formatCoords(lat: number, lon: number): string {
  const ns = lat >= 0 ? 'N' : 'S';
  const ew = lon >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(3)}° ${ns}, ${Math.abs(lon).toFixed(3)}° ${ew}`;
}

export function getRangeStandings(range: MountainRange) {
  const byContinent = dataset.ranges
    .filter((r) => r.continent_id === range.continent_id)
    .sort((a, b) => b.highest_peak_m - a.highest_peak_m);
  const byOrigin = dataset.ranges
    .filter((r) => r.origin_id === range.origin_id)
    .sort((a, b) => b.highest_peak_m - a.highest_peak_m);
  return {
    elevationRank: range.elevation_rank,
    lengthRank: range.length_rank,
    continentRank: byContinent.findIndex((r) => r.id === range.id) + 1,
    continentTotal: byContinent.length,
    originRank: byOrigin.findIndex((r) => r.id === range.id) + 1,
    originTotal: byOrigin.length,
  };
}

export function buildRangeFaqs(range: MountainRange): Array<{ q: string; a: string }> {
  const continent = continentsMap.get(range.continent_id);
  const origin = originsMap.get(range.origin_id);
  const countryNames = range.countries.map((c) => c.name).join(', ');
  const faqs: Array<{ q: string; a: string }> = [
    {
      q: `What is the highest peak in the ${range.name}?`,
      a: `The highest peak in the ${range.name} is ${range.highest_peak_name}, reaching ${formatElevation(range.highest_peak_m)} above sea level.`,
    },
    {
      q: `How long is the ${range.name}?`,
      a: `The ${range.name} stretches approximately ${formatLength(range.length_km)} with a maximum width around ${range.max_width_km.toLocaleString('en-US')} km, ranking #${range.length_rank} by length in Mountain Index.`,
    },
    {
      q: `Which countries does the ${range.name} span?`,
      a: `Located in ${continent?.name ?? range.continent_id}, the ${range.name} spans ${countryNames}.`,
    },
    {
      q: `How were the ${range.name} formed?`,
      a: `They are classified as ${origin?.name ?? range.origin_id} (${range.age_display}). ${range.geology_note}`,
    },
  ];
  if (range.peaks.length > 0) {
    faqs.push({
      q: `What are other notable peaks in the ${range.name}?`,
      a: `Profiled peaks include ${range.peaks.map((p) => `${p.name} (${p.elevation_m.toLocaleString('en-US')} m)`).join(', ')}.`,
    });
  }
  return faqs;
}
