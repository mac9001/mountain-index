import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { continentsMap, dataset, formatElevation, formatLength, rangesMap } from '../data/db';

export function SubrangesPage() {
  const [continentFilter, setContinentFilter] = useState('all');
  const [parentFilter, setParentFilter] = useState('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return dataset.subranges.filter((s) => {
      if (continentFilter !== 'all' && s.continent_id !== continentFilter) return false;
      if (parentFilter !== 'all' && s.parent_range_id !== parentFilter) return false;
      if (q) {
        const parent = rangesMap.get(s.parent_range_id);
        const hay = `${s.name} ${s.highest_peak_name} ${s.summary} ${s.highlights} ${parent?.name ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [continentFilter, parentFilter, query]);

  return (
    <div className="container page-stack">
      <section className="hero-panel">
        <div className="hero-copy">
          <span className="eyebrow">Sub-Ranges Directory</span>
          <h1>{dataset.subranges.length} Mountain Sub-Ranges &amp; Massifs</h1>
          <p className="hero-lead">
            Explore distinct geological massifs, regional spurs, and alpine sub-ranges beneath Earth&apos;s{' '}
            {dataset.ranges.length} major mountain systems—from the Mahalangur Himal and Baltoro Muztagh to the
            Cordillera Blanca, Pennine Alps, and Teton Range.
          </p>
        </div>
      </section>

      <section className="section-block" aria-label="Filter sub-ranges">
        <div className="filter-bar">
          <input
            type="search"
            className="search-input"
            placeholder="Search sub-range, massif, or peak..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search sub-ranges"
          />
          <select
            className="filter-select"
            value={continentFilter}
            onChange={(e) => setContinentFilter(e.target.value)}
            aria-label="Filter by continent"
          >
            <option value="all">All Continents ({dataset.continents.length})</option>
            {dataset.continents.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <select
            className="filter-select"
            value={parentFilter}
            onChange={(e) => setParentFilter(e.target.value)}
            aria-label="Filter by parent range"
          >
            <option value="all">All Parent Ranges ({dataset.ranges.length})</option>
            {dataset.ranges.map((r) => (
              <option key={r.id} value={r.id}>{r.name}</option>
            ))}
          </select>
        </div>
        <p className="muted">
          Showing {filtered.length} of {dataset.subranges.length} profiled sub-ranges.
        </p>
      </section>

      <section className="range-grid" aria-label="Sub-ranges list">
        {filtered.map((s) => {
          const parent = rangesMap.get(s.parent_range_id);
          const continent = continentsMap.get(s.continent_id);
          return (
            <Link key={s.id} to={`/subranges/${s.id}/`} className="range-card">
              <div className="range-card-head">
                <span className="pill-tag">{parent?.name ?? s.parent_range_id}</span>
                <span className="muted">{continent?.name ?? s.continent_id}</span>
              </div>
              <h3>{s.name}</h3>
              <p className="muted">{s.summary}</p>
              <dl className="card-stats">
                <div>
                  <dt>Summit</dt>
                  <dd>{s.highest_peak_name}</dd>
                </div>
                <div>
                  <dt>Elevation</dt>
                  <dd className="mono">{formatElevation(s.highest_peak_m)}</dd>
                </div>
                <div>
                  <dt>Length</dt>
                  <dd className="mono">{formatLength(s.length_km)}</dd>
                </div>
              </dl>
            </Link>
          );
        })}
      </section>
    </div>
  );
}
