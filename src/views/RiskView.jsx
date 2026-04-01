import { useState } from 'react';
import { AlertTriangle, TrendingDown, UserMinus, Headphones, Activity } from 'lucide-react';
import HealthBadge from '../components/HealthBadge';
import { accounts } from '../data/accounts';

const riskTypes = [
  { key: 'all', label: 'All Risks', icon: AlertTriangle },
  { key: 'usage_drop', label: 'Usage Drop', icon: TrendingDown },
  { key: 'negative_sentiment', label: 'Negative Sentiment', icon: Activity },
  { key: 'stakeholder_change', label: 'Stakeholder Change', icon: UserMinus },
  { key: 'ticket_spike', label: 'Ticket Spike', icon: Headphones },
  { key: 'engagement_drop', label: 'Engagement Drop', icon: TrendingDown },
  { key: 'stalled', label: 'Stalled', icon: AlertTriangle },
];

export default function RiskView({ onSelectAccount }) {
  const [filter, setFilter] = useState('all');
  const [sevFilter, setSevFilter] = useState('all');

  const riskyAccounts = accounts
    .filter(a => a.riskSignals.length > 0)
    .filter(a => filter === 'all' || a.riskSignals.some(r => r.type === filter))
    .filter(a => sevFilter === 'all' || a.riskSignals.some(r => r.severity === sevFilter))
    .sort((a, b) => a.healthScore - b.healthScore);

  const riskCounts = {};
  accounts.forEach(a => a.riskSignals.forEach(r => { riskCounts[r.type] = (riskCounts[r.type] || 0) + 1; }));

  return (
    <div className="view">
      <div className="view-header">
        <h1>Risk Signals</h1>
        <p className="view-sub">Clear view of who is at risk across your book</p>
      </div>

      <div className="filter-bar">
        <div className="filter-group">
          {riskTypes.map(rt => (
            <button key={rt.key} className={`filter-btn ${filter === rt.key ? 'active' : ''}`} onClick={() => setFilter(rt.key)}>
              <rt.icon size={14} />
              {rt.label}
              {rt.key !== 'all' && riskCounts[rt.key] ? <span className="filter-count">{riskCounts[rt.key]}</span> : null}
            </button>
          ))}
        </div>
        <div className="filter-group">
          {['all', 'high', 'medium'].map(s => (
            <button key={s} className={`filter-btn sev ${sevFilter === s ? 'active' : ''} ${s}`} onClick={() => setSevFilter(s)}>
              {s === 'all' ? 'All Severity' : s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Account</th>
              <th>Tier</th>
              <th>Health</th>
              <th>ARR</th>
              <th>Signals</th>
              <th>Source</th>
            </tr>
          </thead>
          <tbody>
            {riskyAccounts.map(a => (
              <tr key={a.id} className="clickable-row" onClick={() => onSelectAccount(a)}>
                <td className="account-name">{a.name}</td>
                <td><span className="badge tier">{a.tier}</span></td>
                <td><HealthBadge score={a.healthScore} size="sm" /></td>
                <td>${(a.arr / 1000).toFixed(0)}K</td>
                <td>
                  <div className="risk-tags">
                    {a.riskSignals
                      .filter(r => filter === 'all' || r.type === filter)
                      .filter(r => sevFilter === 'all' || r.severity === sevFilter)
                      .map((r, i) => (
                        <span key={i} className={`risk-tag ${r.severity}`}>{r.detail}</span>
                      ))}
                  </div>
                </td>
                <td className="source-col">
                  {a.riskSignals.map(r => r.type).includes('usage_drop') && <span className="source-badge">Mixpanel</span>}
                  {a.riskSignals.map(r => r.type).includes('negative_sentiment') && <span className="source-badge">Gong</span>}
                  {a.riskSignals.map(r => r.type).includes('stakeholder_change') && <span className="source-badge">LinkedIn</span>}
                  {a.riskSignals.map(r => r.type).includes('ticket_spike') && <span className="source-badge">Zendesk</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {riskyAccounts.length === 0 && <div className="empty-state large">No accounts match the selected filters</div>}
    </div>
  );
}
