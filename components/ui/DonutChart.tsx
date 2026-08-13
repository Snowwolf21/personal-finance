interface Segment {
  value: number;
  color: string;
  label: string;
}

interface DonutChartProps {
  segments: Segment[];
  size?: number;
  strokeWidth?: number;
  centerLabel?: string;
  centerSublabel?: string;
}

export default function DonutChart({
  segments,
  size = 240,
  strokeWidth = 28,
  centerLabel,
  centerSublabel,
}: DonutChartProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const cx = size / 2;
  const cy = size / 2;

  const total = segments.reduce((s, seg) => s + seg.value, 0);

  // Build dash offsets using a local loop accumulator
  const renderedSegments = [];
  let cumulativePercent = 0;
  for (const seg of segments) {
    const percent = total > 0 ? seg.value / total : 0;
    const dash = percent * circumference;
    const gap = circumference - dash;
    const offset = circumference * (1 - cumulativePercent) - circumference / 4;
    cumulativePercent += percent;
    renderedSegments.push({ ...seg, dash, gap, offset });
  }

  return (
    <div className="donut-wrap" style={{ width: size, height: size }}>
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        aria-hidden="true"
        role="img"
      >
        {/* Background track */}
        <circle
          cx={cx}
          cy={cy}
          r={radius}
          fill="none"
          stroke="#F2F2F2"
          strokeWidth={strokeWidth}
        />
        {/* Segments */}
        {renderedSegments.map((seg, i) => (
          <circle
            key={i}
            cx={cx}
            cy={cy}
            r={radius}
            fill="none"
            stroke={seg.color}
            strokeWidth={strokeWidth}
            strokeDasharray={`${seg.dash} ${seg.gap}`}
            strokeDashoffset={seg.offset}
            strokeLinecap="butt"
            style={{ transition: 'stroke-dasharray 600ms ease' }}
          />
        ))}
      </svg>
      {(centerLabel || centerSublabel) && (
        <div className="donut-center-label">
          {centerLabel && (
            <div className="text-xl text-bold">{centerLabel}</div>
          )}
          {centerSublabel && (
            <div className="text-xs text-grey-500">{centerSublabel}</div>
          )}
        </div>
      )}
    </div>
  );
}
