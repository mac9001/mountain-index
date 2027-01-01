import { describe, expect, it } from 'vitest';
import {
  continentsMap,
  dataset,
  formatCoords,
  formatElevation,
  formatLength,
  originsMap,
  rangesMap,
  subrangesMap,
} from './db';

describe('Mountain Index Phase 1 dataset', () => {
  it('contains 28 unique ranges across all 7 continents with ranks 1..28', () => {
    expect(dataset.counts.ranges).toBe(28);
    expect(dataset.ranges).toHaveLength(28);
    expect(rangesMap.size).toBe(28);
    expect(new Set(dataset.ranges.map((r) => r.continent_id)).size).toBe(7);

    const ranks = dataset.ranges.map((r) => r.rank);
    expect(ranks[0]).toBe(1);
    expect(ranks[27]).toBe(28);
    expect(new Set(ranks).size).toBe(28);
  });

  it('has valid foreign keys, bounding boxes, and signature peaks matching highest_peak_m', () => {
    for (const r of dataset.ranges) {
      expect(continentsMap.has(r.continent_id)).toBe(true);
      expect(originsMap.has(r.origin_id)).toBe(true);
      expect(r.countries.length).toBeGreaterThanOrEqual(1);
      expect(r.bbox_s).toBeLessThan(r.bbox_n);
      expect(r.bbox_w).toBeLessThan(r.bbox_e);
      expect(r.peaks.length).toBeGreaterThanOrEqual(3);
      expect(r.peaks[0].elevation_m).toBe(r.highest_peak_m);
      expect(r.peaks[0].name).toBe(r.highest_peak_name);
      for (const p of r.peaks) {
        expect(p.lat).toBeGreaterThanOrEqual(-90);
        expect(p.lat).toBeLessThanOrEqual(90);
        expect(p.lon).toBeGreaterThanOrEqual(-180);
        expect(p.lon).toBeLessThanOrEqual(180);
      }
    }
  });

  it('formats elevation, length, and coordinates cleanly', () => {
    expect(formatElevation(8849)).toBe('8,849 m (29,032 ft)');
    expect(formatLength(7000)).toBe('7,000 km (4,350 mi)');
    expect(formatCoords(27.988, 86.925)).toBe('27.988° N, 86.925° E');
  });

  it('includes valid sub-ranges linked to all 28 parent ranges', () => {
    expect(dataset.counts.subranges).toBe(dataset.subranges.length);
    expect(dataset.subranges.length).toBeGreaterThanOrEqual(56);
    expect(subrangesMap.size).toBe(dataset.subranges.length);
    const coveredRanges = new Set<string>();
    for (const s of dataset.subranges) {
      expect(rangesMap.has(s.parent_range_id)).toBe(true);
      expect(continentsMap.has(s.continent_id)).toBe(true);
      expect(s.bbox_s).toBeLessThan(s.bbox_n);
      expect(s.bbox_w).toBeLessThan(s.bbox_e);
      coveredRanges.add(s.parent_range_id);
    }
    expect(coveredRanges.size).toBe(28);
  });
});
