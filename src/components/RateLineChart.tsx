import { useState } from 'react';
import type { StatBucket } from '../lib/stats';

interface RateLineChartProps {
  buckets: StatBucket[];
}

const WIDTH = 680;
const HEIGHT = 240;
const PADDING = { top: 16, right: 16, bottom: 28, left: 40 };
const PLOT_WIDTH = WIDTH - PADDING.left - PADDING.right;
const PLOT_HEIGHT = HEIGHT - PADDING.top - PADDING.bottom;
const GRID_STEPS = [0, 25, 50, 75, 100];

export function RateLineChart({ buckets }: RateLineChartProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const xOf = (index: number) =>
    PADDING.left + (buckets.length > 1 ? (index * PLOT_WIDTH) / (buckets.length - 1) : PLOT_WIDTH / 2);
  const yOf = (rate: number) => PADDING.top + PLOT_HEIGHT - (rate / 100) * PLOT_HEIGHT;

  const linePath = buckets.map((bucket, index) => `${index === 0 ? 'M' : 'L'} ${xOf(index)} ${yOf(bucket.rate)}`).join(' ');
  const active = activeIndex !== null ? buckets[activeIndex] : null;

  return (
    <div className="chart-container">
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="chart-svg" role="img" aria-label="완료율 추이 차트">
        {GRID_STEPS.map((step) => (
          <g key={step}>
            <line
              x1={PADDING.left}
              x2={WIDTH - PADDING.right}
              y1={yOf(step)}
              y2={yOf(step)}
              className={step === 0 ? 'chart-axis-line' : 'chart-gridline'}
            />
            <text
              x={PADDING.left - 8}
              y={yOf(step)}
              className="chart-axis-label"
              textAnchor="end"
              dominantBaseline="middle"
            >
              {step}%
            </text>
          </g>
        ))}

        <path d={linePath} className="chart-line chart-line-series-1" fill="none" />

        {buckets.map((bucket, index) => (
          <g key={bucket.key}>
            <circle cx={xOf(index)} cy={yOf(bucket.rate)} r={4} className="chart-point chart-point-series-1" />
            <circle
              cx={xOf(index)}
              cy={yOf(bucket.rate)}
              r={10}
              className="chart-hit-target"
              tabIndex={0}
              role="button"
              aria-label={`${bucket.label}: 완료율 ${Math.round(bucket.rate)}%, ${bucket.completed}/${bucket.total}건`}
              onMouseEnter={() => setActiveIndex(index)}
              onMouseLeave={() => setActiveIndex(null)}
              onFocus={() => setActiveIndex(index)}
              onBlur={() => setActiveIndex(null)}
            />
            <text x={xOf(index)} y={HEIGHT - 8} className="chart-axis-label" textAnchor="middle">
              {bucket.label}
            </text>
          </g>
        ))}
      </svg>

      {active && activeIndex !== null && (
        <div
          className="chart-tooltip"
          style={{ left: `${(xOf(activeIndex) / WIDTH) * 100}%`, top: `${(yOf(active.rate) / HEIGHT) * 100}%` }}
        >
          <strong>{active.label}</strong>
          <span>완료율 {Math.round(active.rate)}%</span>
          <span>
            {active.completed} / {active.total}건
          </span>
        </div>
      )}
    </div>
  );
}
