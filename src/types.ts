export interface Continent {
  id: string;
  name: string;
  sort_order: number;
  description: string;
}

export interface Origin {
  id: string;
  name: string;
  sort_order: number;
  description: string;
}

export interface Country {
  id: string;
  name: string;
  iso2: string;
  continent_id: string;
}

export interface RangeCountryRef {
  id: string;
  name: string;
  iso2: string;
}

export interface RangePeak {
  rank_in_range: number;
  name: string;
  elevation_m: number;
  prominence_m: number | null;
  lat: number;
  lon: number;
  country_id: string;
  country_name: string;
  is_volcano: boolean;
  first_ascent_year: number | null;
}

export type CrosslinkSite = 'volcano' | 'landmark' | 'waterfall';

export interface RangeCrosslink {
  target_site: CrosslinkSite;
  target_slug: string;
  target_name: string;
  relation_note: string;
}

export interface Subrange {
  id: string;
  name: string;
  parent_range_id: string;
  continent_id: string;
  highest_peak_name: string;
  highest_peak_m: number;
  length_km: number;
  lat: number;
  lon: number;
  bbox_w: number;
  bbox_s: number;
  bbox_e: number;
  bbox_n: number;
  summary: string;
  geology_note: string;
  highlights: string;
  wikipedia_slug: string;
}

export interface MountainRange {
  rank: number;
  id: string;
  name: string;
  continent_id: string;
  origin_id: string;
  parent_system: string;
  length_km: number;
  max_width_km: number;
  highest_peak_name: string;
  highest_peak_m: number;
  lat: number;
  lon: number;
  bbox_w: number;
  bbox_s: number;
  bbox_e: number;
  bbox_n: number;
  age_display: string;
  summary: string;
  geology_note: string;
  wikipedia_slug: string;
  elevation_rank: number;
  length_rank: number;
  countries: RangeCountryRef[];
  peaks: RangePeak[];
  crosslinks: RangeCrosslink[];
  subrange_ids: string[];
}

export interface MountainsDataset {
  generatedAt: string;
  counts: {
    ranges: number;
    subranges: number;
    continents: number;
    origins: number;
    countries: number;
    peaks: number;
    crosslinks: number;
  };
  continents: Continent[];
  origins: Origin[];
  countries: Country[];
  ranges: MountainRange[];
  subranges: Subrange[];
}
