import { Link, useParams } from 'react-router-dom';
import { RangeCard } from '../components/RangeCard';
import { RangeComparer } from '../components/RangeComparer';
import { RangeMap } from '../components/RangeMap';
import {
  buildRangeFaqs,
  continentsMap,
  dataset,
  formatElevation,
  formatLength,
  getCrosslinkSiteLabel,
  getCrosslinkUrl,
  getRangeStandings,
  originsMap,
  rangesMap,
} from '../data/db';

export function RangeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const range = id ? rangesMap.get(id) : undefined;

  if (!range) {
    return (
      <div className="container not-found">
        <h1>Mountain Range Not Found</h1>
        <p className="muted">No mountain range matches ID &ldquo;{id}&rdquo;.</p>
        <Link to="/ranges/" className="btn-primary">Browse All Ranges</Link>
      </div>
    );
  }

  const continent = continentsMap.get(range.continent_id);
  const origin = originsMap.get(range.origin_id);
  const standings = getRangeStandings(range);
  const faqs = buildRangeFaqs(range);
  const peers = dataset.ranges.filter(
    (r) => r.continent_id === range.continent_id && r.id !== range.id
  );
  const childSubranges = (dataset.subranges ?? []).filter((s) => s.parent_range_id === range.id);
  const compareSeed = Array.from(new Set([range.id, 'himalayas', 'andes', 'alps'])).slice(0, 4);

  return (
    <div className="container page-flow">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Mountain Index</Link>
        <span aria-hidden="true">/</span>
        <Link to={`/continents/${range.continent_id}/`}>{continent?.name ?? range.continent_id}</Link>
        <span aria-hidden="true">/</span>
        <Link to={`/origins/${range.origin_id}/`}>{origin?.name ?? range.origin_id}</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{range.name}</span>
      </nav>

      <section className="detail-hero">
        <div className="detail-badge-panel">
          <span className="detail-rank">#{range.rank}</span>
          <svg viewBox="0 0 120 72" width="120" height="72" aria-hidden="true">
            <path d="M8 64L38 14L58 44L78 22L112 64H8Z" fill="#1e293b" stroke="#38bdf8" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M38 14L29 29L38 25L45 31L38 14Z" fill="#e0f2fe" />
            <path d="M78 22L71 34L78 30L84 35L78 22Z" fill="#f59e0b" />
          </svg>
          <span className="pill-tag">{origin?.name ?? range.origin_id}</span>
        </div>
        <div className="detail-main">
          <div className="detail-pills">
            <Link to={`/continents/${range.continent_id}/`} className="pill-tag link-pill">
              {continent?.name ?? range.continent_id}
            </Link>
            <span className="pill-tag">{range.parent_system}</span>
          </div>
          <h1>{range.name}</h1>
          <p className="detail-lead">{range.summary}</p>
          <dl className="spec-grid">
            <div>
              <dt>Highest Peak</dt>
              <dd>{range.highest_peak_name} ({formatElevation(range.highest_peak_m)})</dd>
            </div>
            <div>
              <dt>Length</dt>
              <dd>{formatLength(range.length_km)}</dd>
            </div>
            <div>
              <dt>Max Width</dt>
              <dd>{range.max_width_km.toLocaleString('en-US')} km</dd>
            </div>
            <div>
              <dt>Geologic Age</dt>
              <dd>{range.age_display}</dd>
            </div>
            <div>
              <dt>Countries</dt>
              <dd>{range.countries.map((c) => c.name).join(', ')}</dd>
            </div>
            <div>
              <dt>Reference</dt>
              <dd>
                <a
                  href={`https://en.wikipedia.org/wiki/${encodeURIComponent(range.wikipedia_slug)}`}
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

      <section className="standings-grid" aria-label="Rankings">
        <div className="standing-tile">
          <span>Elevation Rank</span>
          <strong>#{standings.elevationRank}</strong>
          <small>of {dataset.ranges.length} ranges</small>
        </div>
        <div className="standing-tile">
          <span>Length Rank</span>
          <strong>#{standings.lengthRank}</strong>
          <small>of {dataset.ranges.length} ranges</small>
        </div>
        <Link to={`/continents/${range.continent_id}/`} className="standing-tile">
          <span>{continent?.name} Rank</span>
          <strong>#{standings.continentRank}</strong>
          <small>of {standings.continentTotal} ranges</small>
        </Link>
        <Link to={`/origins/${range.origin_id}/`} className="standing-tile">
          <span>{origin?.name} Rank</span>
          <strong>#{standings.originRank}</strong>
          <small>of {standings.originTotal} ranges</small>
        </Link>
      </section>

      <section className="section-block" aria-labelledby="map-heading">
        <h2 id="map-heading">Range Footprint &amp; Signature Peaks Map</h2>
        <p className="muted">
          Natural Earth projection showing the {range.name} footprint, country borders, and{' '}
          {range.peaks.length} signature peaks (gold halo denotes volcanic peaks).
        </p>
        <RangeMap ranges={dataset.ranges} focusRange={range} defaultZoom showLocalityStrip height={400} />
      </section>

      <section className="section-block" aria-labelledby="peaks-heading">
        <h2 id="peaks-heading">Signature Peaks (Phase 2 Ready)</h2>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Peak</th>
                <th>Country</th>
                <th className="num">Elevation</th>
                <th className="num">Prominence</th>
                <th className="num">First Ascent</th>
                <th>Type</th>
              </tr>
            </thead>
            <tbody>
              {range.peaks.map((p) => (
                <tr key={p.rank_in_range}>
                  <td className="mono">{p.rank_in_range}</td>
                  <td><strong>{p.name}</strong></td>
                  <td>{p.country_name}</td>
                  <td className="num mono">{formatElevation(p.elevation_m)}</td>
                  <td className="num mono">{p.prominence_m ? `${p.prominence_m.toLocaleString('en-US')} m` : '—'}</td>
                  <td className="num mono">{p.first_ascent_year ?? '—'}</td>
                  <td>
                    {p.is_volcano ? (
                      <span className="pill-tag volcano-pill">Volcanic</span>
                    ) : (
                      <span className="muted">Summit</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="editorial-card" aria-labelledby="geology-heading">
        <h2 id="geology-heading">Geology &amp; Formation</h2>
        <p>{range.geology_note}</p>
      </section>

      {childSubranges.length > 0 && (
        <section className="section-block" aria-labelledby="subranges-heading">
          <h2 id="subranges-heading">Notable Sub-Ranges &amp; Massifs</h2>
          <div className="range-grid">
            {childSubranges.map((s) => (
              <Link key={s.id} to={`/subranges/${s.id}/`} className="range-card">
                <div className="range-card-head">
                  <span className="pill-tag">Sub-Range</span>
                  <span className="mono">{formatLength(s.length_km)}</span>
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

      <RangeComparer initialIds={compareSeed} title={`Compare ${range.name}`} />

      {range.crosslinks.length > 0 && (
        <section className="section-block" aria-labelledby="cross-heading">
          <h2 id="cross-heading">Cross-Index Connections</h2>
          <div className="cross-grid">
            {range.crosslinks.map((cl) => (
              <a
                key={`${cl.target_site}-${cl.target_slug}`}
                href={getCrosslinkUrl(cl.target_site, cl.target_slug)}
                target="_blank"
                rel="noreferrer"
                className="cross-card"
              >
                <span className="eyebrow">{getCrosslinkSiteLabel(cl.target_site)}</span>
                <h3>{cl.target_name} &nearr;</h3>
                <p className="muted">{cl.relation_note}</p>
              </a>
            ))}
          </div>
        </section>
      )}

      {peers.length > 0 && (
        <section className="section-block" aria-labelledby="peers-heading">
          <h2 id="peers-heading">More Ranges in {continent?.name ?? range.continent_id}</h2>
          <div className="range-grid">
            {peers.map((r) => (
              <RangeCard key={r.id} range={r} />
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
