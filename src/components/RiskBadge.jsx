const LABELS = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  critical: 'Critical',
};

export default function RiskBadge({ level, compact = false }) {
  if (!level) return null;
  return (
    <span
      className={`risk-badge risk-badge--${level} ${
        compact ? 'risk-badge--compact' : ''
      }`}
    >
      {compact ? LABELS[level][0] : LABELS[level]}
    </span>
  );
}
