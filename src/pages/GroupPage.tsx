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
    </div>
  );
}
