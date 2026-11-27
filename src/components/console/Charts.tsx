import { formatCompact, formatNumber } from '../../utils/format';

export interface TrendSeries {
  label: string;
  color: string;
  values: number[];
  fill?: boolean;
}

const CHART_WIDTH = 720;
const PADDING = { top: 18, right: 18, bottom: 30, left: 48 };

export function TrendChart({
  labels,
  series,
  height = 240,
  ariaLabel,
}: {
  labels: string[];
  series: TrendSeries[];
  height?: number;
  ariaLabel: string;
}) {
  const plotWidth = CHART_WIDTH - PADDING.left - PADDING.right;
  const plotHeight = height - PADDING.top - PADDING.bottom;
  const maxValue = Math.max(1, ...series.flatMap((item) => item.values));
  const ticks = [0, 0.25, 0.5, 0.75, 1];

  const x = (index: number) =>
    PADDING.left + (labels.length <= 1 ? plotWidth / 2 : (index / (labels.length - 1)) * plotWidth);
  const y = (value: number) => PADDING.top + plotHeight - (value / maxValue) * plotHeight;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        {series.map((item) => (
          <span key={item.label} className="inline-flex items-center gap-2 text-xs text-[#57534E]">
            <span
              className="inline-block h-2 w-2 rounded-full"
              style={{ backgroundColor: item.color }}
              aria-hidden="true"
            />
            {item.label}
          </span>
        ))}
      </div>

      <svg
        viewBox={`0 0 ${CHART_WIDTH} ${height}`}
        className="h-auto w-full"
        role="img"
        aria-label={ariaLabel}
      >
        {ticks.map((tick) => {
          const value = maxValue * tick;
          const yPos = y(value);
          return (
            <g key={tick}>
              <line
                x1={PADDING.left}
                x2={CHART_WIDTH - PADDING.right}
                y1={yPos}
                y2={yPos}
                stroke="#E7E2D8"
                strokeWidth="1"
                strokeDasharray={tick === 0 ? undefined : '3 4'}
              />
              <text
                x={PADDING.left - 10}
                y={yPos + 4}
                textAnchor="end"
                fontSize="11"
                fill="#78716C"
                fontFamily="var(--font-sans)"
              >
                {formatCompact(Math.round(value))}
              </text>
            </g>
          );
        })}

        {labels.map((label, index) => (
          <text
            key={`${label}-${index}`}
            x={x(index)}
            y={height - 8}
            textAnchor="middle"
            fontSize="11"
            fill="#78716C"
            fontFamily="var(--font-sans)"
          >
            {label}
          </text>
        ))}

        {series.map((item) => {
          const points = item.values.map((value, index) => `${x(index)},${y(value)}`).join(' ');
          const baseline = PADDING.top + plotHeight;
          return (
            <g key={item.label}>
              {item.fill && (
                <polygon
                  points={`${x(0)},${baseline} ${points} ${x(item.values.length - 1)},${baseline}`}
                  fill={item.color}
                  opacity="0.1"
                />
              )}
              <polyline
                points={points}
                fill="none"
                stroke={item.color}
                strokeWidth="2.5"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              {item.values.map((value, index) => (
                <circle
                  key={index}
                  cx={x(index)}
                  cy={y(value)}
                  r={index === item.values.length - 1 ? 3.5 : 2}
                  fill={item.color}
                />
              ))}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function BarChart({
  data,
  height = 250,
  color = '#9A3412',
  ariaLabel,
}: {
  data: Array<{ label: string; value: number }>;
  height?: number;
  color?: string;
  ariaLabel: string;
}) {
  const plotWidth = CHART_WIDTH - PADDING.left - PADDING.right;
  const plotHeight = height - PADDING.top - PADDING.bottom;
  const maxValue = Math.max(1, ...data.map((item) => item.value));
  const slot = plotWidth / Math.max(1, data.length);
  const barWidth = Math.min(64, slot * 0.52);
  const ticks = [0, 0.25, 0.5, 0.75, 1];
  const baseY = PADDING.top + plotHeight;

  return (
    <svg
      viewBox={`0 0 ${CHART_WIDTH} ${height}`}
      className="h-auto w-full"
      role="img"
      aria-label={ariaLabel}
    >
      {ticks.map((tick) => {
        const value = maxValue * tick;
        const yPos = PADDING.top + plotHeight - tick * plotHeight;
        return (
          <g key={tick}>
            <line
              x1={PADDING.left}
              x2={CHART_WIDTH - PADDING.right}
              y1={yPos}
              y2={yPos}
              stroke="#E7E2D8"
              strokeWidth="1"
              strokeDasharray={tick === 0 ? undefined : '3 4'}
            />
            <text
              x={PADDING.left - 10}
              y={yPos + 4}
              textAnchor="end"
              fontSize="11"
              fill="#78716C"
              fontFamily="var(--font-sans)"
            >
              {formatCompact(Math.round(value))}
            </text>
          </g>
        );
      })}

      {data.map((item, index) => {
        const barHeight = (item.value / maxValue) * plotHeight;
        const xPos = PADDING.left + slot * index + (slot - barWidth) / 2;
        return (
          <g key={item.label}>
            <rect
              x={xPos}
              y={baseY - barHeight}
              width={barWidth}
              height={barHeight}
              rx="2"
              fill={color}
              opacity={index === 0 ? 1 : 0.82}
            />
            <text
              x={xPos + barWidth / 2}
              y={baseY - barHeight - 8}
              textAnchor="middle"
              fontSize="11"
              fill="#1C1917"
              fontFamily="var(--font-mono)"
            >
              {formatNumber(item.value)}
            </text>
            <text
              x={xPos + barWidth / 2}
              y={height - 8}
              textAnchor="middle"
              fontSize="11"
              fill="#57534E"
              fontFamily="var(--font-sans)"
            >
              {item.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function DonutChart({
  segments,
  centerValue,
  centerLabel,
  size = 190,
  ariaLabel,
}: {
  segments: Array<{ label: string; value: number; color: string }>;
  centerValue: string;
  centerLabel: string;
  size?: number;
  ariaLabel: string;
}) {
  const radius = 70;
  const strokeWidth = 22;
  const circumference = 2 * Math.PI * radius;
  const total = Math.max(
    1,
    segments.reduce((sum, segment) => sum + segment.value, 0)
  );

  let offset = 0;

  return (
    <svg
      viewBox="0 0 200 200"
      width={size}
      height={size}
      role="img"
      aria-label={ariaLabel}
      className="max-w-full"
    >
      <circle
        cx="100"
        cy="100"
        r={radius}
        fill="none"
        stroke="#F3EFE6"
        strokeWidth={strokeWidth}
      />
      {segments.map((segment) => {
        const length = (segment.value / total) * circumference;
        const dash = `${Math.max(length - 2, 0)} ${circumference - Math.max(length - 2, 0)}`;
        const element = (
          <circle
            key={segment.label}
            cx="100"
            cy="100"
            r={radius}
            fill="none"
            stroke={segment.color}
            strokeWidth={strokeWidth}
            strokeDasharray={dash}
            strokeDashoffset={-offset}
            transform="rotate(-90 100 100)"
          />
        );
        offset += length;
        return element;
      })}
      <text
        x="100"
        y="96"
        textAnchor="middle"
        fontSize="26"
        fontWeight="600"
        fill="#1C1917"
        fontFamily="var(--font-serif)"
      >
        {centerValue}
      </text>
      <text
        x="100"
        y="118"
        textAnchor="middle"
        fontSize="10"
        fill="#78716C"
        fontFamily="var(--font-sans)"
        letterSpacing="1"
      >
        {centerLabel}
      </text>
    </svg>
  );
}
