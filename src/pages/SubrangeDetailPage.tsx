import { Link, useParams } from 'react-router-dom';
import {
  continentsMap,
  dataset,
  formatCoords,
  formatElevation,
  formatLength,
  originsMap,
  rangesMap,
  subrangesMap,
} from '../data/db';

export function SubrangeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const subrange = id ? subrangesMap.get(id) : undefined;

  if (!subrange) {
    return (
      <div className="container page-stack">
        <h1>Sub-range not found</h1>
        <p>
          <Link to="/subranges/">Browse all sub-ranges</Link> or <Link to="/">return to the Mountain Index atlas</Link>.
        </p>
      </div>
    );
  }

  const parent = rangesMap.get(subrange.parent_range_id);
  const continent = continentsMap.get(subrange.continent_id);
  const origin = parent ? originsMap.get(parent.origin_id) : undefined;

  const siblings = dataset.subranges.filter(
    (s) => s.parent_range_id === subrange.parent_range_id && s.id !== subrange.id
  );
  const elevRank =
    [...dataset.subranges]
      .sort((a, b) => b.highest_peak_m - a.highest_peak_m)
      .findIndex((s) => s.id === subrange.id) + 1;

  const faqs = [
    {
      q: `What is the highest peak in the ${subrange.name}?`,
      a: `The highest summit in the ${subrange.name} is ${subrange.highest_peak_name}, reaching ${formatElevation(subrange.highest_peak_m)} above sea level.`,
    },
    {
      q: `Which major mountain range is the ${subrange.name} part of?`,
      a: `The ${subrange.name} is a sub-range of the ${parent?.name ?? subrange.parent_range_id} in ${continent?.name ?? subrange.continent_id}.`,
    },
    {
      q: `How was the ${subrange.name} formed geologically?`,
      a: subrange.geology_note,
    },
    {
      q: `What are the main landmarks and highlights of the ${subrange.name}?`,
      a: `Notable features include ${subrange.highlights}`,
    },
  ];

  return (
    <div className="container page-stack">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/">Atlas</Link>
        <span>/</span>
        <Link to="/subranges/">Sub-Ranges</Link>
        <span>/</span>
        {parent && (
          <>
            <Link to={`/ranges/${parent.id}/`}>{parent.name}</Link>
            <span>/</span>
          </>
        )}
        <span>{subrange.name}</span>
      </nav>

      <section className="detail-hero">
        <div className="detail-main">
          <div className="detail-pills">
            {parent && (
              <Link to={`/ranges/${parent.id}/`} className="pill-tag link-pill">
                {parent.name}
              </Link>
            )}
            <Link to={`/continents/${subrange.continent_id}/`} className="pill-tag link-pill">
              {continent?.name ?? subrange.continent_id}
            </Link>
            {origin && <span className="pill-tag">{origin.name}</span>}
          </div>
          <h1>{subrange.name}</h1>
          <p className="detail-lead">{subrange.summary}</p>
          <dl className="spec-grid">
            <div>
              <dt>Highest Peak</dt>
              <dd>{subrange.highest_peak_name} ({formatElevation(subrange.highest_peak_m)})</dd>
            </div>
            <div>
              <dt>Sub-Range Length</dt>
              <dd>{formatLength(subrange.length_km)}</dd>
            </div>
            <div>
              <dt>Parent System</dt>
              <dd>
                {parent ? (
                  <Link to={`/ranges/${parent.id}/`}>{parent.name}</Link>
                ) : (
                  subrange.parent_range_id
                )}
              </dd>
            </div>
            <div>
              <dt>Coordinates</dt>
              <dd className="mono">{formatCoords(subrange.lat, subrange.lon)}</dd>
            </div>
            <div>
              <dt>Sub-Range Elevation Rank</dt>
              <dd>#{elevRank} of {dataset.subranges.length} profiled sub-ranges</dd>
            </div>
            <div>
              <dt>Reference</dt>
              <dd>
                <a
                  href={`https://en.wikipedia.org/wiki/${encodeURIComponent(subrange.wikipedia_slug)}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  Wikipedia &nearr;
                </a>
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="editorial-card" aria-labelledby="geology-heading">
        <h2 id="geology-heading">Geology &amp; Tectonic Setting</h2>
        <p>{subrange.geology_note}</p>
        <p>
          Within the broader {parent?.name ?? subrange.parent_range_id} system
          {parent ? ` (${parent.age_display}, ${parent.parent_system})` : ''}, the {subrange.name} spans
          roughly {formatLength(subrange.length_km)} around {formatCoords(subrange.lat, subrange.lon)} and rises to{' '}
          {subrange.highest_peak_name} at {formatElevation(subrange.highest_peak_m)}.
          {parent && ` Across the full ${parent.name}, tectonic uplift reaches ${formatElevation(parent.highest_peak_m)} at ${parent.highest_peak_name}.`}
        </p>
      </section>

      <section className="editorial-card" aria-labelledby="highlights-heading">
        <h2 id="highlights-heading">Key Peaks, Glaciers &amp; Landmarks</h2>
        <p>
          Signature features of the {subrange.name} include {subrange.highlights} Its bounding footprint extends from{' '}
          {subrange.bbox_s.toFixed(1)}° to {subrange.bbox_n.toFixed(1)}° latitude and {subrange.bbox_w.toFixed(1)}° to{' '}
          {subrange.bbox_e.toFixed(1)}° longitude, making it one of the most distinctive alpine sectors in{' '}
          {continent?.name ?? subrange.continent_id}.
        </p>
      </section>

      {siblings.length > 0 && (
        <section className="section-block" aria-labelledby="siblings-heading">
          <h2 id="siblings-heading">Other Sub-Ranges in the {parent?.name ?? subrange.parent_range_id}</h2>
          <div className="range-grid">
            {siblings.map((s) => (
              <Link key={s.id} to={`/subranges/${s.id}/`} className="range-card">
                <div className="range-card-head">
                  <span className="pill-tag">{parent?.name ?? s.parent_range_id}</span>
                </div>
                <h3>{s.name}</h3>
                <p className="muted">{s.summary}</p>
                <dl className="card-stats">
                  <div>
                    <dt>Highest Peak</dt>
                    <dd>{s.highest_peak_name}</dd>
                  </div>
                  <div>
                    <dt>Elevation</dt>
                    <dd className="mono">{formatElevation(s.highest_peak_m)}</dd>
                  </div>
                </dl>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="section-block" aria-labelledby="faq-heading">
        <h2 id="faq-heading">Frequently Asked Questions</h2>
        <div className="faq-list">
          {faqs.map((f) => (
            <details key={f.q} className="faq-item">
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
