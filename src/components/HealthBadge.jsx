export default function HealthBadge({ score, size = 'md' }) {
  const color = score >= 70 ? 'var(--green)' : score >= 40 ? 'var(--amber)' : 'var(--red)';
  const label = score >= 70 ? 'Healthy' : score >= 40 ? 'Monitor' : 'At Risk';
  const cls = size === 'sm' ? 'health-badge sm' : 'health-badge';
  return (
    <span className={cls} style={{ '--health-color': color }}>
      <span className="health-dot" />
      {score} — {label}
    </span>
  );
}
