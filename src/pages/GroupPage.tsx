import { Link, useParams } from 'react-router-dom';
import { RangeCard } from '../components/RangeCard';
import { RangeMap } from '../components/RangeMap';
import { continentsMap, dataset, originsMap } from '../data/db';

export function GroupPage({ kind }: { kind: 'continent' | 'origin' }) {
  const { id } = useParams<{ id: string }>();
  const meta = kind === 'continent' ? (id ? continentsMap.get(id) : undefined) : id ? originsMap.get(id) : undefined;
  const items = dataset.ranges.filter((r) =>
    kind === 'continent' ? r.continent_id === id : r.origin_id === id
  );

  if (!meta) {
    return (
      <div className="container not-found">
        <h1>Collection Not Found</h1>
        <Link to="/ranges/" className="btn-primary">Browse All Ranges</Link>
      </div>
    );
  }

  return (
    <div className="container page-flow">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Mountain Index</Link>
        <span aria-hidden="true">/</span>
        <Link to="/ranges/">Ranges</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{meta.name}</span>
      </nav>

      <header className="group-header">
        <p className="eyebrow">{kind === 'continent' ? 'Continent Atlas' : 'Geologic Formation'}</p>
        <h1>{meta.name}</h1>
        <p className="hero-lead">{meta.description}</p>
        <p className="results-meta">
          <strong>{items.length}</strong> mountain {items.length === 1 ? 'range' : 'ranges'} in Phase 1
        </p>
      </header>

      <RangeMap ranges={items} defaultZoom={kind === 'continent'} height={360} />

      <div className="range-grid">
        {items.map((r) => (
          <RangeCard key={r.id} range={r} />
        ))}
      </div>

      <section className="seo-guide" style={{ marginTop: '2.5rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border, #2a3441)' }}>
        <h2>About {meta.name} Mountain Systems</h2>
        <p>
          {kind === 'continent'
            ? `${meta.name} hosts ${items.length} major ${items.length === 1 ? 'mountain range' : 'mountain ranges'} in the Mountain Index Phase 1 atlas. Across this region, topography reflects the interplay between plate tectonics, glacial carving, river incision, and regional climate belts.`
            : `${meta.name} mountain systems account for ${items.length} major ${items.length === 1 ? 'range' : 'ranges'} in the Mountain Index Phase 1 atlas. Each belt preserves a distinct structural history—from crustal shortening and thrust faulting to volcanic construction and long-term erosional unroofing.`}
        </p>
        <p>
          {items.length > 0 && (() => {
            const tallest = [...items].sort((a, b) => (b.highest_peak_m || 0) - (a.highest_peak_m || 0))[0];
            const longest = [...items].sort((a, b) => (b.length_km || 0) - (a.length_km || 0))[0];
            return `Within this group, ${tallest.name} reaches the highest elevation at ${tallest.highest_peak_m?.toLocaleString('en-US')} m (${tallest.highest_peak_name}), while ${longest.name} spans the greatest horizontal distance at roughly ${longest.length_km?.toLocaleString('en-US')} km.`;
          })()}
          {' '}Select any range card above to inspect its interactive Natural Earth boundary map, elevation profile, signature summits, drainage basins, and neighboring tectonic belts, or use the <Link to="/compare/">Range Comparer</Link> to plot elevations and lengths side by side. Every range profile combines standardized peak heights, crustal origin notes, and drainage divides so continental and volcanic systems can be compared accurately across all seven continents.
        </p>
      </section>
    </div>
  );
}
