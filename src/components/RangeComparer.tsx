import { useState } from 'react';
import { Link } from 'react-router-dom';
import { dataset, formatElevation, formatLength, rangesMap } from '../data/db';

type Mode = 'elevation' | 'length';

interface Props {
  initialIds?: string[];
  title?: string;
}

export function RangeComparer({
  initialIds = ['himalayas', 'andes', 'alps', 'rocky-mountains'],
  title = 'True-Scale Range Comparer',
}: Props) {
  const [mode, setMode] = useState<Mode>('elevation');
  const [selectedIds, setSelectedIds] = useState<string[]>(initialIds);
  const [pickerId, setPickerId] = useState('');

  const items = selectedIds
    .map((id) => rangesMap.get(id))
    .filter((r): r is NonNullable<typeof r> => Boolean(r));

  const maxVal = mode === 'elevation' ? 9000 : 7500;
  const W = 780;
  const H = 260;
  const padBottom = 38;
  const padTop = 26;
  const chartH = H - padBottom - padTop;

  const addRange = (id: string) => {
    if (!id || selectedIds.includes(id) || selectedIds.length >= 6) return;
    setSelectedIds([...selectedIds, id]);
    setPickerId('');
  };

  const removeRange = (id: string) => {
    if (selectedIds.length <= 1) return;
    setSelectedIds(selectedIds.filter((x) => x !== id));
  };

  return (
    <section className="comparer-card" aria-label={title}>
      <div className="comparer-head">
        <div>
          <h2>{title}</h2>
          <p className="muted">
            {mode === 'elevation'
              ? 'Summit elevation of each range’s highest peak plotted to the same vertical scale (Everest = 8,849 m).'
              : 'Total horizontal span of each mountain range plotted to the same scale (Andes = 7,000 km).'}
          </p>
        </div>
        <div className="mode-switcher" role="group" aria-label="Comparison metric">
          <button
            type="button"
            className={`tab-btn${mode === 'elevation' ? ' active' : ''}`}
            onClick={() => setMode('elevation')}
          >
            Elevation
          </button>
          <button
            type="button"
            className={`tab-btn${mode === 'length' ? ' active' : ''}`}
            onClick={() => setMode('length')}
          >
            Length
          </button>
        </div>
      </div>

      <div className="comparer-svg-wrap">
        <svg viewBox={`0 0 ${W} ${H}`} className="comparer-svg" role="img" aria-label={title}>
          {[0, 0.25, 0.5, 0.75, 1].map((t) => {
            const y = padTop + chartH * (1 - t);
            const val = Math.round(maxVal * t);
            return (
              <g key={t}>
                <line
                  x1={56}
                  y1={y}
                  x2={W - 18}
                  y2={y}
                  stroke="var(--border-subtle)"
                  strokeDasharray="4 4"
                />
                <text x={48} y={y + 4} textAnchor="end" className="cmp-axis">
                  {mode === 'elevation' ? `${val.toLocaleString('en-US')} m` : `${val.toLocaleString('en-US')} km`}
                </text>
              </g>
            );
          })}

          {items.map((r, i) => {
            const slotW = (W - 84) / Math.max(1, items.length);
            const cx = 66 + slotW * i + slotW / 2;
            const val = mode === 'elevation' ? r.highest_peak_m : r.length_km;
            const barH = Math.max(6, (val / maxVal) * chartH);
            const baseY = padTop + chartH;
            const halfBase = Math.min(48, slotW * 0.36);

            if (mode === 'elevation') {
              return (
                <g key={r.id}>
                  <polygon
                    points={`${cx},${baseY - barH} ${cx + halfBase},${baseY} ${cx - halfBase},${baseY}`}
                    fill={i === 0 ? 'var(--gold)' : 'var(--accent)'}
                    fillOpacity={i === 0 ? 0.85 : 0.7}
                    stroke={i === 0 ? '#fde68a' : 'var(--accent-bright)'}
                    strokeWidth={1.5}
                  />
                  <text x={cx} y={baseY - barH - 7} textAnchor="middle" className="cmp-val">
                    {r.highest_peak_m.toLocaleString('en-US')} m
                  </text>
                  <text x={cx} y={baseY + 18} textAnchor="middle" className="cmp-label">
                    {r.name.length > 15 ? `${r.name.slice(0, 14)}…` : r.name}
                  </text>
                </g>
              );
            }
            const rectW = Math.min(64, slotW * 0.56);
            return (
              <g key={r.id}>
                <rect
                  x={cx - rectW / 2}
                  y={baseY - barH}
                  width={rectW}
                  height={barH}
                  rx={6}
                  fill={i === 0 ? 'var(--gold)' : 'var(--accent)'}
                  fillOpacity={0.8}
                />
                <text x={cx} y={baseY - barH - 7} textAnchor="middle" className="cmp-val">
                  {r.length_km.toLocaleString('en-US')} km
                </text>
                <text x={cx} y={baseY + 18} textAnchor="middle" className="cmp-label">
                  {r.name.length > 15 ? `${r.name.slice(0, 14)}…` : r.name}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="comparer-chips">
        {items.map((r) => (
          <span key={r.id} className="cmp-chip">
            <Link to={`/ranges/${r.id}/`}>{r.name}</Link>
            <small className="muted">
              {mode === 'elevation' ? formatElevation(r.highest_peak_m) : formatLength(r.length_km)}
            </small>
            {items.length > 1 && (
              <button
                type="button"
                aria-label={`Remove ${r.name}`}
                onClick={() => removeRange(r.id)}
              >
                &times;
              </button>
            )}
          </span>
        ))}
      </div>

      {items.length < 6 && (
        <div className="comparer-add">
          <label className="visually-hidden" htmlFor="range-picker">
            Add a mountain range
          </label>
          <select
            id="range-picker"
            className="select-input"
            value={pickerId}
            onChange={(e) => addRange(e.target.value)}
          >
            <option value="">+ Add range to compare…</option>
            {dataset.ranges
              .filter((r) => !selectedIds.includes(r.id))
              .map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name} ({r.highest_peak_m.toLocaleString('en-US')} m · {r.length_km.toLocaleString('en-US')} km)
                </option>
              ))}
          </select>
        </div>
      )}
    </section>
  );
}
