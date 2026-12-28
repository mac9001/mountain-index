import { geoGraticule10, geoNaturalEarth1, geoPath } from 'd3-geo';
import { useId, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { feature, mesh } from 'topojson-client';
import type { GeometryCollection, Topology } from 'topojson-specification';
import countriesTopo from 'world-atlas/countries-110m.json';
import { formatCoords } from '../data/db';
import type { MountainRange } from '../types';

const W = 880;
const H = 430;

const topo = countriesTopo as unknown as Topology<{
  countries: GeometryCollection;
  land: GeometryCollection;
}>;
const worldLand = feature(topo, topo.objects.land);
const countryBorders = mesh(topo, topo.objects.countries, (a, b) => a !== b);
const graticule = geoGraticule10();

interface Props {
  ranges: MountainRange[];
  focusRange?: MountainRange;
  height?: number;
  defaultZoom?: boolean;
  showLocalityStrip?: boolean;
}

export function RangeMap({
  ranges,
  focusRange,
  height = 410,
  defaultZoom = Boolean(focusRange),
  showLocalityStrip = false,
}: Props) {
  const lonSpanOfFocus = focusRange ? Math.abs(focusRange.bbox_e - focusRange.bbox_w) : 0;
  const canZoomFocus = Boolean(focusRange && lonSpanOfFocus < 200);
  const canZoomCollection = !focusRange && ranges.length > 0 && ranges.length < 28;
  const canZoom = canZoomFocus || canZoomCollection;

  const [zoom, setZoom] = useState(defaultZoom && canZoom);
  const uid = useId().replace(/:/g, '');
  const frameClipId = `mi-frame-${uid}`;
  const landClipId = `mi-land-${uid}`;

  const { path, project, isZoomed } = useMemo(() => {
    const projection = geoNaturalEarth1();
    let zoomed = false;

    if (zoom && focusRange && canZoomFocus) {
      const latPad = Math.max(4, (focusRange.bbox_n - focusRange.bbox_s) * 0.35);
      const lonPad = Math.max(7, (focusRange.bbox_e - focusRange.bbox_w) * 0.35);
      const s = Math.max(-86, focusRange.bbox_s - latPad);
      const n = Math.min(82, focusRange.bbox_n + latPad);
      const w = Math.max(-178, focusRange.bbox_w - lonPad);
      const e = Math.min(178, focusRange.bbox_e + lonPad);
      projection.fitExtent(
        [
          [26, 26],
          [W - 26, H - 26],
        ],
        {
          type: 'Feature',
          properties: {},
          geometry: {
            type: 'MultiPoint',
            coordinates: [
              [w, s],
              [e, n],
              [w, n],
              [e, s],
            ],
          },
        }
      );
      zoomed = true;
    } else if (zoom && ranges.length > 0 && canZoomCollection) {
      const lats = ranges.map((r) => r.lat);
      const lons = ranges.map((r) => r.lon);
      const span = Math.max(...lons) - Math.min(...lons);
      if (span < 200) {
        const latPad = Math.max(8, (Math.max(...lats) - Math.min(...lats)) * 0.25);
        const lonPad = Math.max(12, span * 0.25);
        projection.fitExtent(
          [
            [28, 28],
            [W - 28, H - 28],
          ],
          {
            type: 'Feature',
            properties: {},
            geometry: {
              type: 'MultiPoint',
              coordinates: [
                [Math.max(-178, Math.min(...lons) - lonPad), Math.max(-84, Math.min(...lats) - latPad)],
                [Math.min(178, Math.max(...lons) + lonPad), Math.min(82, Math.max(...lats) + latPad)],
              ],
            },
          }
        );
        zoomed = true;
      } else {
        projection.fitExtent(
          [
            [8, 8],
            [W - 8, H - 8],
          ],
          { type: 'Sphere' }
        );
      }
    } else {
      projection.fitExtent(
        [
          [8, 8],
          [W - 8, H - 8],
        ],
        { type: 'Sphere' }
      );
    }

    return {
      path: geoPath(projection),
      project: (lon: number, lat: number) => projection([lon, lat]),
      isZoomed: zoomed,
    };
  }, [zoom, focusRange, ranges, canZoomFocus, canZoomCollection]);

  const landPath = path(worldLand) ?? '';
  const bordersPath = path(countryBorders) ?? '';
  const spherePath = path({ type: 'Sphere' }) ?? '';
  const graticulePath = path(graticule) ?? '';

  const bboxPath = useMemo(() => {
    if (!focusRange || lonSpanOfFocus >= 200) return '';
    const { bbox_w: w, bbox_s: s, bbox_e: e, bbox_n: n } = focusRange;
    return (
      path({
        type: 'Feature',
        properties: {},
        geometry: {
          type: 'Polygon',
          coordinates: [
            [
              [w, s],
              [w, n],
              [e, n],
              [e, s],
              [w, s],
            ],
          ],
        },
      }) ?? ''
    );
  }, [focusRange, lonSpanOfFocus, path]);

  const osmUrl = focusRange
    ? `https://www.openstreetmap.org/?mlat=${focusRange.lat}&mlon=${focusRange.lon}#map=7/${focusRange.lat}/${focusRange.lon}`
    : '';

  return (
    <div className="world-map-wrap">
      {canZoom && (
        <div className="map-toolbar">
          <button type="button" className={!zoom ? 'on' : ''} onClick={() => setZoom(false)}>
            World view
          </button>
          <button type="button" className={zoom ? 'on' : ''} onClick={() => setZoom(true)}>
            {focusRange ? 'Zoom to range' : 'Zoom to region'}
          </button>
          {focusRange && (
            <span className="map-toolbar-meta muted">
              {focusRange.peaks.length} signature peaks plotted
            </span>
          )}
        </div>
      )}

      <div className="map-frame">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="world-map-svg"
          style={{ maxBlockSize: `${height}px` }}
          role="img"
          aria-label={
            focusRange
              ? `Natural Earth range map of the ${focusRange.name} and signature peaks`
              : `Natural Earth world atlas showing ${ranges.length} major mountain ranges`
          }
        >
          <defs>
            <clipPath id={frameClipId}>
              <rect width={W} height={H} rx={10} />
            </clipPath>
            <clipPath id={landClipId}>
              <path d={landPath} />
            </clipPath>
          </defs>

          <g clipPath={`url(#${frameClipId})`}>
            <rect className="map-ocean" width={W} height={H} />
            <path className="map-sphere" d={spherePath} />
            <path className="map-graticule" d={graticulePath} />
            <path className="map-land" d={landPath} />
            <path className="map-borders" d={bordersPath} />

            {bboxPath && (
              <g className="map-footprint" clipPath={`url(#${landClipId})`}>
                <path d={bboxPath} />
                <title>Approximate footprint of the {focusRange?.name}</title>
              </g>
            )}

            <g>
              {ranges
                .filter((r) => r.id !== focusRange?.id)
                .map((r) => {
                  const xy = project(r.lon, r.lat);
                  if (!xy) return null;
                  if (isZoomed && (xy[0] < -16 || xy[0] > W + 16 || xy[1] < -16 || xy[1] > H + 16)) {
                    return null;
                  }
                  return (
                    <Link key={r.id} to={`/ranges/${r.id}/`}>
                      <polygon
                        className="map-peak-peer"
                        points={`${xy[0]},${xy[1] - 5.5} ${xy[0] + 5},${xy[1] + 4} ${xy[0] - 5},${xy[1] + 4}`}
                      >
                        <title>{`${r.name} — ${r.highest_peak_name} (${r.highest_peak_m.toLocaleString('en-US')} m)`}</title>
                      </polygon>
                    </Link>
                  );
                })}
            </g>

            {focusRange &&
              focusRange.peaks.map((p) => {
                const xy = project(p.lon, p.lat);
                if (!xy) return null;
                const top = p.rank_in_range === 1;
                const size = top ? 8 : 5.5;
                return (
                  <g key={`${focusRange.id}-${p.rank_in_range}`} transform={`translate(${xy[0]},${xy[1]})`}>
                    {p.is_volcano && <circle className="map-volcano-halo" r={size + 5} />}
                    {top && <circle className="map-pin-ring" r={15} />}
                    <polygon
                      className={top ? 'map-peak-active' : p.is_volcano ? 'map-peak-volcano' : 'map-peak-sub'}
                      points={`0,${-size} ${size * 0.9},${size * 0.72} ${-size * 0.9},${size * 0.72}`}
                    >
                      <title>{`${p.name} — ${p.elevation_m.toLocaleString('en-US')} m (${p.country_name})${p.is_volcano ? ' · Volcanic peak' : ''}`}</title>
                    </polygon>
                  </g>
                );
              })}
          </g>
        </svg>
      </div>

      {showLocalityStrip && focusRange && (
        <ul className="map-locality-list">
          <li>
            <span className="map-dot" aria-hidden="true" />
            <strong>{focusRange.highest_peak_name}</strong>
            <span className="muted">
              {' '}
              &middot; {focusRange.countries.map((c) => c.name).join(', ')}
            </span>
            <span className="map-site-tag">{formatCoords(focusRange.lat, focusRange.lon)}</span>
            <p className="muted map-locality-note">
              <span>{focusRange.parent_system}</span>
              <span> &middot; {focusRange.age_display}</span>
              <span> &middot; </span>
              <a href={osmUrl} target="_blank" rel="noreferrer">
                OpenStreetMap &nearr;
              </a>
            </p>
          </li>
        </ul>
      )}
    </div>
  );
}
