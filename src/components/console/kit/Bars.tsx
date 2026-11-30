'use client';
import { useState } from 'react';

type Row = { label: string; value: number };

/** One series as bars, hand-drawn like StackedBars. `format` writes a value for the axis and the hover line. */
export function Bars({
  rows,
  name,
  format = (v) => v.toLocaleString('en-IN'),
  height = 170,
}: {
  rows: Row[];
  name: string;
  format?: (v: number) => string;
  height?: number;
}) {
  const [i, setI] = useState<number | null>(null);
  const W = 720;
  const P = { l: 44, r: 4, t: 8, b: 20 };
  const max = Math.max(1, ...rows.map((r) => r.value));
  const bw = (W - P.l - P.r) / Math.max(1, rows.length);
  const y = (v: number) => P.t + (height - P.t - P.b) * (1 - v / max);
  const every = Math.max(1, Math.ceil(rows.length / 8));
  const hot = i == null ? null : rows[i];

  return (
    <div className="relative">
      <svg
        viewBox={`0 0 ${W} ${height}`}
        className="h-auto w-full"
        role="img"
        aria-label={`${name} per day`}
        onMouseLeave={() => setI(null)}
      >
        {[0, max / 2, max].map((t) => (
          <g key={t}>
            <line x1={P.l} x2={W - P.r} y1={y(t)} y2={y(t)} stroke="var(--border)" />
            <text
              x={P.l - 6}
              y={y(t) + 4}
              textAnchor="end"
              fontSize="10"
              fill="var(--muted-foreground)"
            >
              {format(t)}
            </text>
          </g>
        ))}
        {rows.map((r, k) => (
          <g key={r.label} onMouseEnter={() => setI(k)}>
            <rect
              x={P.l + k * bw}
              y={P.t}
              width={bw}
              height={height - P.t - P.b}
              fill="transparent"
            />
            <rect
              x={P.l + k * bw + 1.5}
              y={y(r.value)}
              width={Math.max(1, bw - 3)}
              height={Math.max(0, y(0) - y(r.value))}
              rx={2}
              fill="var(--primary)"
              opacity={i == null || i === k ? 1 : 0.45}
            />
            {k % every === 0 && (
              <text
                x={P.l + k * bw + bw / 2}
                y={height - 5}
                textAnchor="middle"
                fontSize="10"
                fill="var(--muted-foreground)"
              >
                {r.label}
              </text>
            )}
          </g>
        ))}
      </svg>
      <p className="tabular mt-1 min-h-4 text-right text-xs text-muted-foreground">
        {hot ? `${hot.label}: ${format(hot.value)} ${name.toLowerCase()}` : ''}
      </p>
    </div>
  );
}
