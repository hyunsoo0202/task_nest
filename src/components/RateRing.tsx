interface RateRingProps {
  rate: number;
  size?: number;
  strokeWidth?: number;
}

export function RateRing({ rate, size = 56, strokeWidth = 6 }: RateRingProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clampedRate = Math.max(0, Math.min(100, rate));
  const offset = circumference - (clampedRate / 100) * circumference;
  const center = size / 2;

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
      <circle cx={center} cy={center} r={radius} strokeWidth={strokeWidth} fill="none" className="rate-ring-track" />
      <circle
        cx={center}
        cy={center}
        r={radius}
        strokeWidth={strokeWidth}
        fill="none"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        transform={`rotate(-90 ${center} ${center})`}
        className="rate-ring-progress"
      />
    </svg>
  );
}
