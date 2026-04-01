import { useState } from 'react';
import { Copy, Mail, CheckCircle, Lightbulb } from 'lucide-react';
import toast from 'react-hot-toast';
import HealthBadge from '../components/HealthBadge';
import MetricCard from '../components/MetricCard';
import { accounts, generateRecommendations } from '../data/accounts';

export default function ActionsView({ onSelectAccount }) {
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [dismissed, setDismissed] = useState(() => {
    try { return JSON.parse(localStorage.getItem('oa-dismissed-actions') || '[]'); } catch { return []; }
  });

  const allRecs = accounts.flatMap(a =>
    generateRecommendations(a).map(r => ({ ...r, account: a, key: `${a.id}-${r.action}` }))
  );

  const filtered = allRecs
    .filter(r => !dismissed.includes(r.key))
    .filter(r => priorityFilter === 'all' || r.priority === priorityFilter)
    .filter(r => typeFilter === 'all' || r.type === typeFilter)
    .sort((a, b) => {
      const p = { high: 0, medium: 1, low: 2 };
      if (p[a.priority] !== p[b.priority]) return p[a.priority] - p[b.priority];
      return a.account.healthScore - b.account.healthScore;
    });

  const highCount = allRecs.filter(r => r.priority === 'high' && !dismissed.includes(r.key)).length;
  const medCount = allRecs.filter(r => r.priority === 'medium' && !dismissed.includes(r.key)).length;

  function dismiss(key) {
    const next = [...dismissed, key];
    setDismissed(next);
    localStorage.setItem('oa-dismissed-actions', JSON.stringify(next));
    toast.success('Action dismissed');
  }

  function copyActions() {
    const text = filtered.map(r => `[${r.priority.toUpperCase()}] ${r.account.name}: ${r.action} — ${r.reason}`).join('\n');
    navigator.clipboard.writeText(text);
    toast.success(`${filtered.length} actions copied`);
  }

  function emailActions() {
    const subject = encodeURIComponent('[OpenAsset CSM] Recommended Actions Summary');
    const body = encodeURIComponent(filtered.slice(0, 20).map(r => `[${r.priority.toUpperCase()}] ${r.account.name}: ${r.action}\n  Reason: ${r.reason}`).join('\n\n'));
    window.open(`mailto:?subject=${subject}&body=${body}`);
    toast.success('Email draft opened');
  }

  const types = [...new Set(allRecs.map(r => r.type))];

  return (
    <div className="view">
      <div className="view-header">
        <div>
          <h1>Recommended CS Actions</h1>
          <p className="view-sub">Proactive steps based on risk signals & lifecycle data</p>
        </div>
        <div className="header-actions">
          <button className="btn-secondary" onClick={copyActions}><Copy size={14} /> Copy</button>
          <button className="btn-secondary" onClick={emailActions}><Mail size={14} /> Email</button>
        </div>
      </div>

      <div className="metrics-row">
        <MetricCard label="High Priority" value={highCount} sub="Act today" />
        <MetricCard label="Medium Priority" value={medCount} sub="This week" />
        <MetricCard label="Total Actions" value={filtered.length} sub="Pending" />
        <MetricCard label="Dismissed" value={dismissed.length} sub="Completed/skipped" />
      </div>

      <div className="filter-bar">
        <div className="filter-group">
          <label>Priority:</label>
          {['all', 'high', 'medium', 'low'].map(p => (
            <button key={p} className={`filter-btn sev ${priorityFilter === p ? 'active' : ''} ${p}`} onClick={() => setPriorityFilter(p)}>
              {p === 'all' ? 'All' : p.charAt(0).toUpperCase() + p.slice(1)}
            </button>
          ))}
        </div>
        <div className="filter-group">
          <label>Type:</label>
          {['all', ...types].map(t => (
            <button key={t} className={`filter-btn ${typeFilter === t ? 'active' : ''}`} onClick={() => setTypeFilter(t)}>
              {t === 'all' ? 'All' : t}
            </button>
          ))}
        </div>
      </div>

      <div className="actions-list">
        {filtered.map((r, i) => (
          <div key={i} className={`action-card ${r.priority}`}>
            <div className={`priority-stripe ${r.priority}`} />
            <div className="action-body" onClick={() => onSelectAccount(r.account)}>
              <div className="action-top">
                <span className="account-name clickable">{r.account.name}</span>
                <HealthBadge score={r.account.healthScore} size="sm" />
                <span className="badge tier">{r.account.tier}</span>
                <span className="badge">${(r.account.arr / 1000).toFixed(0)}K</span>
              </div>
              <div className="action-main">
                <Lightbulb size={16} />
                <div>
                  <div className="action-text">{r.action}</div>
                  <div className="action-reason">{r.reason}</div>
                </div>
              </div>
            </div>
            <button className="dismiss-btn" onClick={() => dismiss(r.key)} title="Mark as done / dismiss">
              <CheckCircle size={16} />
            </button>
          </div>
        ))}
        {filtered.length === 0 && <div className="empty-state large">No pending actions — nice work!</div>}
      </div>
    </div>
  );
}
