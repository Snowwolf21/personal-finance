interface ProgressBarProps {
  value: number; // 0–100
  color: string;
  label?: string;
}

export default function ProgressBar({ value, color, label }: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, value));
  return (
    <div
      className="progress-track"
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
    >
      <div
        className="progress-fill"
        style={{ width: `${clamped}%`, background: color }}
      />
    </div>
  );
}
