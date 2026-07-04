import { useState } from 'react';
import type { StatBucket } from '../lib/stats';

interface CountBarChartProps {
  buckets: StatBucket[];
}

const WIDTH = 680;
const HEIGHT = 240;
const PADDING = { top: 16, right: 16, bottom: 28, left: 40 };
const PLOT_WIDTH = WIDTH - PADDING.left - PADDING.right;
const PLOT_HEIGHT = HEIGHT - PADDING.top - PADDING.bottom;
const BAR_GAP = 2;
const GROUP_GAP = 6;
const GRID_DIVISIONS = 4;

export function CountBarChart({ buckets }: CountBarChartProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const maxValue = Math.max(1, ...buckets.map((bucket) => bucket.total));
  const groupWidth = PLOT_WIDTH / buckets.length;
  const barWidth = Math.max(1, (groupWidth - GROUP_GAP - BAR_GAP) / 2);

  const yOf = (value: number) => PADDING.top + PLOT_HEIGHT - (value / maxValue) * PLOT_HEIGHT;
  const heightOf = (value: number) => (value / maxValue) * PLOT_HEIGHT;

  // maxValue is often a small integer (a handful of todos/day), so a fixed
  // 4-division split can round two steps to the same integer (e.g. maxValue=2
  // -> 0,1,1,2,2). Cap the tick count at maxValue itself to keep ticks unique.
  const tickCount = Math.min(GRID_DIVISIONS, maxValue) + 1;
  const gridValues = Array.from({ length: tickCount }, (_, step) => Math.round((maxValue / (tickCount - 1)) * step));

  const active = activeIndex !== null ? buckets[activeIndex] : null;
  const activeGroupCenter = activeIndex !== null ? PADDING.left + activeIndex * groupWidth + groupWidth / 2 : 0;

  return (
    <div className="chart-container">
      <div className="chart-legend">
        <span className="chart-legend-item">
          <span className="chart-legend-swatch chart-legend-swatch-series-1" />
          완료
        </span>
        <span className="chart-legend-item">
          <span className="chart-legend-swatch chart-legend-swatch-series-2" />
          전체
        </span>
      </div>

      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="chart-svg" role="img" aria-label="완료/전체 개수 비교 차트">
        {gridValues.map((value) => (
          <g key={value}>
            <line
              x1={PADDING.left}
              x2={WIDTH - PADDING.right}
              y1={yOf(value)}
              y2={yOf(value)}
              className={value === 0 ? 'chart-axis-line' : 'chart-gridline'}
            />
            <text
              x={PADDING.left - 8}
              y={yOf(value)}
              className="chart-axis-label"
              textAnchor="end"
              dominantBaseline="middle"
            >
              {value}
            </text>
          </g>
        ))}

        {buckets.map((bucket, index) => {
          const groupX = PADDING.left + index * groupWidth + GROUP_GAP / 2;
          const completedX = groupX;
          const totalX = groupX + barWidth + BAR_GAP;

          return (
            <g key={bucket.key}>
              <rect
                x={completedX}
                y={yOf(bucket.completed)}
                width={barWidth}
                height={heightOf(bucket.completed)}
                className="chart-bar chart-bar-series-1"
              />
              <rect
                x={totalX}
                y={yOf(bucket.total)}
                width={barWidth}
                height={heightOf(bucket.total)}
                className="chart-bar chart-bar-series-2"
              />
              <rect
                x={PADDING.left + index * groupWidth}
                y={PADDING.top}
                width={groupWidth}
                height={PLOT_HEIGHT}
                className="chart-hit-target"
                tabIndex={0}
                role="button"
                aria-label={`${bucket.label}: 완료율 ${Math.round(bucket.rate)}%, 완료 ${bucket.completed}건, 전체 ${bucket.total}건`}
                onMouseEnter={() => setActiveIndex(index)}
                onMouseLeave={() => setActiveIndex(null)}
                onFocus={() => setActiveIndex(index)}
                onBlur={() => setActiveIndex(null)}
              />
              <text
                x={PADDING.left + index * groupWidth + groupWidth / 2}
                y={HEIGHT - 8}
                className="chart-axis-label"
                textAnchor="middle"
              >
                {bucket.label}
              </text>
            </g>
          );
        })}
      </svg>

      {active && activeIndex !== null && (
        <div
          className="chart-tooltip"
          style={{
            left: `${(activeGroupCenter / WIDTH) * 100}%`,
            top: `${(yOf(Math.max(active.completed, active.total)) / HEIGHT) * 100}%`,
          }}
        >
          <strong>{active.label}</strong>
          <span>완료율 {Math.round(active.rate)}%</span>
          <span>
            완료 {active.completed} / 전체 {active.total}건
          </span>
        </div>
      )}
    </div>
  );
}
