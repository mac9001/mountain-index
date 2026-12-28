import { Link } from 'react-router-dom';
import { continentsMap, formatElevation, formatLength, originsMap } from '../data/db';
import type { MountainRange } from '../types';

export function RangeCard({ range }: { range: MountainRange }) {
  const continent = continentsMap.get(range.continent_id);
  const origin = originsMap.get(range.origin_id);

  return (
    <article className="range-card-wrap">
      <Link to={`/ranges/${range.id}/`} className="range-card">
        <div className="card-top">
          <span className="rank-badge">#{range.rank}</span>
          <span className="pill-tag">{origin?.name ?? range.origin_id}</span>
        </div>
        <div className="card-body">
          <h3 className="card-title">{range.name}</h3>
          <p className="card-location">
            {continent?.name ?? range.continent_id} &middot; {range.countries.length}{' '}
            {range.countries.length === 1 ? 'country' : 'countries'}
          </p>
          <p className="card-subtitle">{range.summary}</p>
        </div>
        <dl className="card-metrics">
          <div>
            <dt>Highest Peak</dt>
            <dd>{formatElevation(range.highest_peak_m)}</dd>
          </div>
          <div>
            <dt>Length</dt>
            <dd>{formatLength(range.length_km)}</dd>
          </div>
          <div>
            <dt>Peaks</dt>
            <dd>{range.peaks.length} profiled</dd>
          </div>
        </dl>
      </Link>
    </article>
  );
}
