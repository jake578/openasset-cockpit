import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

export default function MetricCard({ label, value, trend, onClick, sub }) {
  const trendIcon = trend > 0 ? <TrendingUp size={14} /> : trend < 0 ? <TrendingDown size={14} /> : <Minus size={14} />;
  const trendClass = trend > 0 ? 'trend up' : trend < 0 ? 'trend down' : 'trend flat';
  return (
    <button className="metric-card" onClick={onClick} type="button">
      <div className="metric-label">{label}</div>
      <div className="metric-value">{value}</div>
      {trend !== undefined && (
        <div className={trendClass}>{trendIcon} {Math.abs(trend)}%</div>
      )}
      {sub && <div className="metric-sub">{sub}</div>}
    </button>
  );
}
