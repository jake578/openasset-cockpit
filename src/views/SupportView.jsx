import { useState } from 'react';
import { Headphones, AlertTriangle } from 'lucide-react';
import HealthBadge from '../components/HealthBadge';
import MetricCard from '../components/MetricCard';
import { accounts } from '../data/accounts';

export default function SupportView({ onSelectAccount }) {
  const [sevFilter, setSevFilter] = useState('all');

  const allTickets = accounts.flatMap(a => a.tickets.map(t => ({ ...t, account: a })));
  const openTickets = allTickets.filter(t => t.status === 'open' || t.status === 'pending');
  const urgentTickets = openTickets.filter(t => t.severity === 'urgent' || t.severity === 'high');

  // Theme detection
  const themes = {};
  allTickets.forEach(t => {
    const key = t.subject;
    if (!themes[key]) themes[key] = { subject: key, count: 0, accounts: new Set() };
    themes[key].count++;
    themes[key].accounts.add(t.account.name);
  });
  const topThemes = Object.values(themes).sort((a, b) => b.count - a.count).slice(0, 8);

  const accountsWithTickets = accounts
    .filter(a => a.tickets.length > 0)
    .sort((a, b) => b.openTickets - a.openTickets);

  const filtered = sevFilter === 'all' ? openTickets : openTickets.filter(t => t.severity === sevFilter);

  return (
    <div className="view">
      <div className="view-header">
        <h1>Support Visibility</h1>
        <p className="view-sub">Open tickets, themes & whether CS should act vs route to support</p>
      </div>

      <div className="metrics-row">
        <MetricCard label="Open Tickets" value={openTickets.length} sub="Across all accounts" />
        <MetricCard label="Urgent/High" value={urgentTickets.length} sub="Need attention" />
        <MetricCard label="Accounts w/ Tickets" value={accountsWithTickets.length} sub={`of ${accounts.length}`} />
        <MetricCard label="Top Theme" value={topThemes[0]?.count || 0} sub={topThemes[0]?.subject || '-'} />
      </div>

      {/* Recurring themes */}
      <div className="section">
        <h2>Recurring Themes</h2>
        <div className="theme-grid">
          {topThemes.map((t, i) => (
            <div key={i} className="theme-card">
              <div className="theme-count">{t.count}x</div>
              <div className="theme-subject">{t.subject}</div>
              <div className="theme-accounts">{t.accounts.size} account{t.accounts.size > 1 ? 's' : ''}</div>
            </div>
          ))}
        </div>
      </div>

      {/* CS action guidance */}
      <div className="section">
        <h2><AlertTriangle size={16} /> CS Action Required</h2>
        <p className="view-sub">Accounts where CS should intervene vs route to support</p>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Account</th><th>Health</th><th>Open Tickets</th><th>Severity Mix</th><th>CS Action?</th></tr></thead>
            <tbody>
              {accountsWithTickets.slice(0, 15).map(a => {
                const highCount = a.tickets.filter(t => t.severity === 'urgent' || t.severity === 'high').length;
                const csAction = highCount >= 2 || a.openTickets > 4 || a.healthScore < 40;
                return (
                  <tr key={a.id} className="clickable-row" onClick={() => onSelectAccount(a)}>
                    <td className="account-name">{a.name}</td>
                    <td><HealthBadge score={a.healthScore} size="sm" /></td>
                    <td>{a.openTickets}</td>
                    <td>
                      {a.tickets.filter(t => t.severity === 'urgent').length > 0 && <span className="sev-badge urgent">urgent</span>}
                      {a.tickets.filter(t => t.severity === 'high').length > 0 && <span className="sev-badge high">high</span>}
                      {a.tickets.filter(t => t.severity === 'medium').length > 0 && <span className="sev-badge medium">med</span>}
                      {a.tickets.filter(t => t.severity === 'low').length > 0 && <span className="sev-badge low">low</span>}
                    </td>
                    <td>
                      {csAction
                        ? <span className="action-badge cs">CS should engage</span>
                        : <span className="action-badge support">Route to support</span>
                      }
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* All open tickets */}
      <div className="section">
        <h2>Open Tickets ({filtered.length})</h2>
        <div className="filter-bar">
          {['all', 'urgent', 'high', 'medium', 'low'].map(s => (
            <button key={s} className={`filter-btn sev ${sevFilter === s ? 'active' : ''} ${s}`} onClick={() => setSevFilter(s)}>
              {s === 'all' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Account</th><th>Severity</th><th>Subject</th><th>Created</th><th>Status</th><th>Replies</th></tr></thead>
            <tbody>
              {filtered.slice(0, 20).map((t, i) => (
                <tr key={i} className="clickable-row" onClick={() => onSelectAccount(t.account)}>
                  <td className="account-name">{t.account.name}</td>
                  <td><span className={`sev-badge ${t.severity}`}>{t.severity}</span></td>
                  <td>{t.subject}</td>
                  <td>{t.created}</td>
                  <td>{t.status}</td>
                  <td>{t.replies}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
