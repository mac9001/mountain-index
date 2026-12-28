import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { RangeCard } from '../components/RangeCard';
import { RangeComparer } from '../components/RangeComparer';
import { RangeMap } from '../components/RangeMap';
import { dataset, formatElevation, formatLength } from '../data/db';

export function HomePage() {
  const [continentId, setContinentId] = useState<string>('');

  const filteredRanges = useMemo(
    () =>
      continentId
        ? dataset.ranges.filter((r) => r.continent_id === continentId)
        : dataset.ranges,
    [continentId]
  );

  const highest = [...dataset.ranges].sort((a, b) => b.highest_peak_m - a.highest_peak_m).slice(0, 6);
  const longest = [...dataset.ranges].sort((a, b) => b.length_km - a.length_km).slice(0, 6);

  return (
    <div className="container page-flow">
      <section className="hero-card">
        <p className="eyebrow">Phase 1 &middot; Range-First Atlas</p>
        <h1>Earth’s Great Mountain Ranges</h1>
        <p className="hero-lead">
          A normalized open-data atlas of {dataset.counts.ranges} major mountain ranges spanning{' '}
          {dataset.counts.continents} continents and {dataset.counts.countries} countries — featuring
          Natural Earth range maps, {dataset.counts.peaks} signature peaks, tectonic origins, and
          true-scale elevation comparison.
        </p>
        <div className="hero-actions">
          <Link to="/ranges/" className="btn-primary">
            Explore All {dataset.counts.ranges} Ranges &rarr;
          </Link>
          <Link to="/compare/" className="btn-secondary">
            Compare Elevation &amp; Length
          </Link>
        </div>
        <dl className="hero-stats">
          <div>
            <dt>Mountain Ranges</dt>
            <dd>{dataset.counts.ranges}</dd>
          </div>
          <div>
            <dt>Continents</dt>
            <dd>{dataset.counts.continents}</dd>
          </div>
          <div>
            <dt>Signature Peaks</dt>
            <dd>{dataset.counts.peaks}</dd>
          </div>
          <div>
            <dt>Cross-Index Links</dt>
            <dd>{dataset.counts.crosslinks}</dd>
          </div>
        </dl>
      </section>

      <section className="section-block" aria-labelledby="atlas-heading">
        <div className="section-head">
          <div>
            <h2 id="atlas-heading">World Mountain Ranges Atlas</h2>
            <p className="muted">Filter by continent or click any summit marker to open its range page.</p>
          </div>
        </div>
        <div className="pill-rail" role="group" aria-label="Filter atlas by continent">
          <button
            type="button"
            className={`filter-pill${continentId === '' ? ' active' : ''}`}
            onClick={() => setContinentId('')}
          >
            All ({dataset.ranges.length})
          </button>
          {dataset.continents.map((c) => {
            const count = dataset.ranges.filter((r) => r.continent_id === c.id).length;
            return (
              <button
                key={c.id}
                type="button"
                className={`filter-pill${continentId === c.id ? ' active' : ''}`}
                onClick={() => setContinentId(c.id)}
              >
                {c.name} ({count})
              </button>
            );
          })}
        </div>
        <RangeMap ranges={filteredRanges} defaultZoom={Boolean(continentId)} height={430} />
      </section>

      <section className="section-block" aria-labelledby="filtered-heading">
        <div className="section-head">
          <h2 id="filtered-heading">
            {continentId
              ? `${dataset.continents.find((c) => c.id === continentId)?.name ?? ''} Ranges`
              : 'Featured Mountain Ranges'}
          </h2>
          <Link to="/ranges/" className="btn-secondary">
            View Filterable Directory &rarr;
          </Link>
        </div>
        <div className="range-grid">
          {filteredRanges.slice(0, continentId ? 12 : 9).map((r) => (
            <RangeCard key={r.id} range={r} />
          ))}
        </div>
      </section>

      <RangeComparer />

      <section className="section-block split-lists">
        <div className="panel-card">
          <h2>Highest Ranges</h2>
          <ol className="rank-list">
            {highest.map((r) => (
              <li key={r.id}>
                <Link to={`/ranges/${r.id}/`}>{r.name}</Link>
                <span className="mono muted">
                  {r.highest_peak_name} &middot; {formatElevation(r.highest_peak_m)}
                </span>
              </li>
            ))}
          </ol>
        </div>
        <div className="panel-card">
          <h2>Longest Ranges</h2>
          <ol className="rank-list">
            {longest.map((r) => (
              <li key={r.id}>
                <Link to={`/ranges/${r.id}/`}>{r.name}</Link>
                <span className="mono muted">{formatLength(r.length_km)}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section-block" aria-labelledby="origins-heading">
        <h2 id="origins-heading">Browse by Geologic Origin</h2>
        <div className="origin-grid">
          {dataset.origins.map((o) => {
            const count = dataset.ranges.filter((r) => r.origin_id === o.id).length;
            return (
              <Link key={o.id} to={`/origins/${o.id}/`} className="origin-tile">
                <strong>{o.name}</strong>
                <span className="mono">{count} ranges</span>
                <p className="muted">{o.description}</p>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
