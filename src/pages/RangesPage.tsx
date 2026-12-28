import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { RangeCard } from '../components/RangeCard';
import { dataset } from '../data/db';

type SortKey = 'rank' | 'elevation' | 'length' | 'name';

export function RangesPage() {
  const [query, setQuery] = useState('');
  const [continentId, setContinentId] = useState('');
  const [originId, setOriginId] = useState('');
  const [sortBy, setSortBy] = useState<SortKey>('rank');

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = dataset.ranges.filter((r) => {
      if (continentId && r.continent_id !== continentId) return false;
      if (originId && r.origin_id !== originId) return false;
      if (!q) return true;
      const hay = `${r.name} ${r.highest_peak_name} ${r.parent_system} ${r.countries.map((c) => c.name).join(' ')} ${r.summary}`.toLowerCase();
      return hay.includes(q);
    });
    return [...list].sort((a, b) => {
      if (sortBy === 'elevation') return b.highest_peak_m - a.highest_peak_m;
      if (sortBy === 'length') return b.length_km - a.length_km;
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      return a.rank - b.rank;
    });
  }, [query, continentId, originId, sortBy]);

  return (
    <div className="container page-flow">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Mountain Index</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Ranges</span>
      </nav>

      <header className="group-header">
        <h1>All {dataset.counts.ranges} Mountain Ranges</h1>
        <p className="hero-lead">
          Filter major mountain systems across all seven continents by tectonic origin, peak elevation, or length.
        </p>
      </header>

      <div className="pill-rail" role="group" aria-label="Filter by continent">
        <button
          type="button"
          className={`filter-pill${continentId === '' ? ' active' : ''}`}
          onClick={() => setContinentId('')}
        >
          All
        </button>
        {dataset.continents.map((c) => (
          <button
            key={c.id}
            type="button"
            className={`filter-pill${continentId === c.id ? ' active' : ''}`}
            onClick={() => setContinentId(c.id)}
          >
            {c.name}
          </button>
        ))}
      </div>

      <div className="search-toolbar">
        <input
          type="search"
          className="search-input"
          placeholder="Search range, highest peak, country, or system…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search mountain ranges"
        />
        <select
          className="select-input"
          value={originId}
          onChange={(e) => setOriginId(e.target.value)}
          aria-label="Filter by geologic origin"
        >
          <option value="">All origins</option>
          {dataset.origins.map((o) => (
            <option key={o.id} value={o.id}>{o.name}</option>
          ))}
        </select>
        <select
          className="select-input"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as SortKey)}
          aria-label="Sort ranges"
        >
          <option value="rank">Sort: Featured rank</option>
          <option value="elevation">Sort: Highest peak</option>
          <option value="length">Sort: Longest span</option>
          <option value="name">Sort: Name A–Z</option>
        </select>
      </div>

      <p className="results-meta">
        Showing <strong>{items.length}</strong> of {dataset.ranges.length} mountain ranges
      </p>

      <div className="range-grid">
        {items.map((r) => (
          <RangeCard key={r.id} range={r} />
        ))}
      </div>
    </div>
  );
}
