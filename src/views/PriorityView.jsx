import { AlertTriangle, Clock, TrendingDown, Users } from 'lucide-react';
import MetricCard from '../components/MetricCard';
import HealthBadge from '../components/HealthBadge';
import { accounts, getAtRiskAccounts } from '../data/accounts';

export default function PriorityView({ onSelectAccount, onViewChange }) {
  const atRisk = getAtRiskAccounts();
  const highRisk = atRisk.filter(a => a.riskSignals.some(r => r.severity === 'high'));
  const stalled = accounts.filter(a => a.daysInStage > a.expectedDaysInStage);
  const noContact7d = accounts.filter(a => {
    const days = Math.floor((new Date() - new Date(a.lastContact)) / 86400000);
    return days > 7;
  });
  const avgHealth = Math.round(accounts.reduce((s, a) => s + a.healthScore, 0) / accounts.length);

  return (
    <div className="view">
      <div className="view-header">
        <h1>Start of Day</h1>
        <p className="view-sub">Accounts needing your attention now</p>
      </div>

      <div className="metrics-row">
        <MetricCard label="Total Accounts" value={accounts.length} onClick={() => onViewChange('accounts')} sub="Your book" />
        <MetricCard label="Avg Health" value={avgHealth} trend={0} onClick={() => onViewChange('risk')} sub="/100" />
        <MetricCard label="High Risk" value={highRisk.length} onClick={() => onViewChange('risk')} sub="Need action today" />
        <MetricCard label="Stalled" value={stalled.length} onClick={() => onViewChange('lifecycle')} sub="Over expected timeline" />
        <MetricCard label="No Contact 7d+" value={noContact7d.length} onClick={() => onViewChange('actions')} sub="Accounts gone quiet" />
      </div>

      <div className="section">
        <h2><AlertTriangle size={16} /> Accounts at Risk ({atRisk.length})</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Account</th>
                <th>Tier</th>
                <th>Health</th>
                <th>Stage</th>
                <th>Risk Signals</th>
                <th>ARR</th>
                <th>Last Contact</th>
              </tr>
            </thead>
            <tbody>
              {atRisk.slice(0, 15).map(a => (
                <tr key={a.id} className="clickable-row" onClick={() => onSelectAccount(a)}>
                  <td className="account-name">{a.name}</td>
                  <td><span className="badge tier">{a.tier}</span></td>
                  <td><HealthBadge score={a.healthScore} size="sm" /></td>
                  <td><span className="stage-badge">{a.stage}</span></td>
                  <td>
                    <div className="risk-tags">
                      {a.riskSignals.slice(0, 3).map((r, i) => (
                        <span key={i} className={`risk-tag ${r.severity}`}>{r.detail}</span>
                      ))}
                    </div>
                  </td>
                  <td>${(a.arr / 1000).toFixed(0)}K</td>
                  <td>{a.lastContact}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
