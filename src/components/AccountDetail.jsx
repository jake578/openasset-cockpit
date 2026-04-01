import { X, Copy, Mail, ExternalLink, AlertTriangle, CheckCircle, Clock, Users, BarChart3 } from 'lucide-react';
import toast from 'react-hot-toast';
import HealthBadge from './HealthBadge';
import { generateRecommendations } from '../data/accounts';

function copyAccount(account) {
  const text = `${account.name} (${account.tier} | ${account.industry})
Health: ${account.healthScore}/100 | Stage: ${account.stage}
ARR: $${(account.arr / 1000).toFixed(0)}K | Users: ${account.activeUsers}/${account.totalUsers} active
Risk Signals: ${account.riskSignals.length > 0 ? account.riskSignals.map(r => r.detail).join('; ') : 'None'}
Open Tickets: ${account.openTickets}
Last Contact: ${account.lastContact}`;
  navigator.clipboard.writeText(text);
  toast.success('Account summary copied');
}

function emailAccount(account) {
  const subject = encodeURIComponent(`[OpenAsset CSM] ${account.name} — Health ${account.healthScore}/100`);
  const body = encodeURIComponent(`Account: ${account.name}\nTier: ${account.tier}\nHealth Score: ${account.healthScore}/100\nStage: ${account.stage}\nRisk Signals: ${account.riskSignals.map(r => r.detail).join(', ') || 'None'}\nOpen Tickets: ${account.openTickets}\n\nRecommended Actions:\n${generateRecommendations(account).map(r => `- ${r.action} (${r.reason})`).join('\n')}`);
  window.open(`mailto:?subject=${subject}&body=${body}`);
  toast.success('Email draft opened');
}

export default function AccountDetail({ account, onClose }) {
  if (!account) return null;
  const recs = generateRecommendations(account);

  return (
    <div className="detail-overlay" onClick={onClose}>
      <div className="detail-panel" onClick={e => e.stopPropagation()}>
        <div className="detail-header">
          <div>
            <h2>{account.name}</h2>
            <div className="detail-meta">
              <span className="badge tier">{account.tier}</span>
              <span className="badge">{account.industry}</span>
              <span className="badge">${(account.arr / 1000).toFixed(0)}K ARR</span>
              <span className="badge">Renewal: {account.renewalDate}</span>
            </div>
          </div>
          <div className="detail-actions">
            <button className="icon-btn" onClick={() => copyAccount(account)} title="Copy summary"><Copy size={16} /></button>
            <button className="icon-btn" onClick={() => emailAccount(account)} title="Email summary"><Mail size={16} /></button>
            <button className="icon-btn" onClick={onClose}><X size={16} /></button>
          </div>
        </div>

        <div className="detail-grid">
          {/* Health & Stage */}
          <div className="detail-section">
            <h3>Health & Lifecycle</h3>
            <div className="detail-row">
              <HealthBadge score={account.healthScore} />
            </div>
            <div className="detail-row">
              <span className="label">Stage</span>
              <span className="stage-badge">{account.stage}</span>
            </div>
            <div className="detail-row">
              <span className="label">Time in Stage</span>
              <span className={account.daysInStage > account.expectedDaysInStage ? 'text-red' : ''}>
                {account.daysInStage}d / {account.expectedDaysInStage}d expected
              </span>
            </div>
            <div className="detail-row">
              <span className="label">Last Contact</span>
              <span>{account.lastContact}</span>
            </div>
            <div className="detail-row">
              <span className="label">CSM</span>
              <span>{account.csm}</span>
            </div>
          </div>

          {/* Risk Signals */}
          <div className="detail-section">
            <h3><AlertTriangle size={14} /> Risk Signals</h3>
            {account.riskSignals.length === 0 ? (
              <div className="empty-state">No active risk signals</div>
            ) : (
              account.riskSignals.map((r, i) => (
                <div key={i} className={`risk-item ${r.severity}`}>
                  <span className="risk-dot" />
                  <span>{r.detail}</span>
                </div>
              ))
            )}
          </div>

          {/* Usage */}
          <div className="detail-section">
            <h3><Users size={14} /> Usage & Adoption</h3>
            <div className="detail-row">
              <span className="label">Active Users</span>
              <span>{account.activeUsers} / {account.totalUsers} ({Math.round(account.activeUsers / account.totalUsers * 100)}%)</span>
            </div>
            <div className="detail-row">
              <span className="label">Usage Trend (30d)</span>
              <span className={account.usageTrend < 0 ? 'text-red' : 'text-green'}>{account.usageTrend > 0 ? '+' : ''}{account.usageTrend}%</span>
            </div>
            <div className="detail-row">
              <span className="label">Engagement Delta</span>
              <span className={account.engagementDelta < 0 ? 'text-red' : 'text-green'}>{account.engagementDelta > 0 ? '+' : ''}{account.engagementDelta}%</span>
            </div>
            <div className="feature-bars">
              {Object.entries(account.featureAdoption).map(([feat, pct]) => (
                <div key={feat} className="feature-bar-row">
                  <span className="feature-label">{feat}</span>
                  <div className="feature-bar-track">
                    <div className="feature-bar-fill" style={{ width: `${pct}%`, background: pct > 60 ? 'var(--green)' : pct > 30 ? 'var(--amber)' : 'var(--red)' }} />
                  </div>
                  <span className="feature-pct">{pct}%</span>
                </div>
              ))}
            </div>
          </div>

          {/* Support */}
          <div className="detail-section">
            <h3><BarChart3 size={14} /> Support ({account.tickets.length} tickets)</h3>
            {account.tickets.length === 0 ? (
              <div className="empty-state">No open tickets</div>
            ) : (
              <div className="ticket-list">
                {account.tickets.slice(0, 5).map((t, i) => (
                  <div key={i} className={`ticket-item ${t.severity}`}>
                    <span className={`sev-badge ${t.severity}`}>{t.severity}</span>
                    <span className="ticket-subject">{t.subject}</span>
                    <span className="ticket-date">{t.created}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Milestones */}
          <div className="detail-section">
            <h3><Clock size={14} /> Milestones</h3>
            <div className="milestone-list">
              {account.milestones.map((m, i) => (
                <div key={i} className={`milestone-item ${m.completed ? 'done' : m.overdue ? 'overdue' : 'pending'}`}>
                  {m.completed ? <CheckCircle size={14} /> : m.overdue ? <AlertTriangle size={14} /> : <Clock size={14} />}
                  <span>{m.name}</span>
                  {m.completed && <span className="ms-date">{m.completedDate}</span>}
                  {m.overdue && <span className="ms-overdue">Overdue</span>}
                </div>
              ))}
            </div>
          </div>

          {/* Recent Interactions */}
          <div className="detail-section">
            <h3>Recent Interactions</h3>
            {account.recentInteractions.map((r, i) => (
              <div key={i} className="interaction-item">
                <span className="badge">{r.type}</span>
                <span className="interaction-summary">{r.summary}</span>
                <span className="interaction-date">{r.date}</span>
              </div>
            ))}
          </div>

          {/* Recommendations */}
          <div className="detail-section full-width">
            <h3><ExternalLink size={14} /> Recommended Actions</h3>
            <div className="rec-list">
              {recs.map((r, i) => (
                <div key={i} className={`rec-item ${r.priority}`}>
                  <span className={`priority-dot ${r.priority}`} />
                  <div>
                    <div className="rec-action">{r.action}</div>
                    <div className="rec-reason">{r.reason}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
