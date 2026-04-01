import { useState } from 'react';
import { CheckCircle, Clock, AlertTriangle } from 'lucide-react';
import HealthBadge from '../components/HealthBadge';
import MetricCard from '../components/MetricCard';
import { accounts, getAccountsByStage } from '../data/accounts';

const stages = ['Onboarding', 'Adoption', 'Growth', 'Renewal'];

export default function LifecycleView({ onSelectAccount }) {
  const [activeStage, setActiveStage] = useState('all');

  const stageCounts = {};
  stages.forEach(s => { stageCounts[s] = getAccountsByStage(s).length; });

  const stalled = accounts.filter(a => a.daysInStage > a.expectedDaysInStage);
  const overdueMilestones = accounts.flatMap(a =>
    a.milestones.filter(m => m.overdue).map(m => ({ ...m, account: a }))
  );

  const filtered = activeStage === 'all' ? accounts : getAccountsByStage(activeStage);

  return (
    <div className="view">
      <div className="view-header">
        <h1>Lifecycle Tracking</h1>
        <p className="view-sub">Onboarding &rarr; Adoption &rarr; Growth &rarr; Renewal</p>
      </div>

      <div className="metrics-row">
        {stages.map(s => (
          <MetricCard
            key={s}
            label={s}
            value={stageCounts[s]}
            onClick={() => setActiveStage(activeStage === s ? 'all' : s)}
            sub={activeStage === s ? 'Filtered' : 'accounts'}
          />
        ))}
        <MetricCard label="Stalled" value={stalled.length} sub="Over expected time" onClick={() => setActiveStage('all')} />
      </div>

      {/* Stage pipeline */}
      <div className="pipeline">
        {stages.map(s => (
          <div key={s} className={`pipeline-stage ${activeStage === s ? 'active' : ''}`} onClick={() => setActiveStage(activeStage === s ? 'all' : s)}>
            <div className="pipeline-label">{s}</div>
            <div className="pipeline-count">{stageCounts[s]}</div>
            <div className="pipeline-bar">
              {getAccountsByStage(s).map(a => (
                <div
                  key={a.id}
                  className="pipeline-dot"
                  title={`${a.name} — ${a.daysInStage}d`}
                  style={{ background: a.daysInStage > a.expectedDaysInStage ? 'var(--red)' : a.healthScore >= 70 ? 'var(--green)' : 'var(--amber)' }}
                  onClick={e => { e.stopPropagation(); onSelectAccount(a); }}
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Stalled / overdue */}
      {overdueMilestones.length > 0 && (
        <div className="section">
          <h2><AlertTriangle size={16} /> Overdue Milestones ({overdueMilestones.length})</h2>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Account</th><th>Milestone</th><th>Stage</th><th>Expected By</th></tr></thead>
              <tbody>
                {overdueMilestones.slice(0, 15).map((m, i) => (
                  <tr key={i} className="clickable-row" onClick={() => onSelectAccount(m.account)}>
                    <td className="account-name">{m.account.name}</td>
                    <td>{m.name}</td>
                    <td><span className="stage-badge">{m.stage}</span></td>
                    <td>Day {m.typical}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Filtered table */}
      <div className="section">
        <h2>{activeStage === 'all' ? 'All Accounts' : activeStage} ({filtered.length})</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Account</th><th>Health</th><th>Days in Stage</th><th>Expected</th><th>Status</th><th>Milestones</th></tr>
            </thead>
            <tbody>
              {filtered.sort((a, b) => b.daysInStage / b.expectedDaysInStage - a.daysInStage / a.expectedDaysInStage).map(a => {
                const done = a.milestones.filter(m => m.completed).length;
                const total = a.milestones.length;
                const overdue = a.daysInStage > a.expectedDaysInStage;
                return (
                  <tr key={a.id} className="clickable-row" onClick={() => onSelectAccount(a)}>
                    <td className="account-name">{a.name}</td>
                    <td><HealthBadge score={a.healthScore} size="sm" /></td>
                    <td className={overdue ? 'text-red bold' : ''}>{a.daysInStage}d</td>
                    <td>{a.expectedDaysInStage}d</td>
                    <td>{overdue ? <span className="risk-tag high">Stalled</span> : <span className="risk-tag low">On Track</span>}</td>
                    <td>
                      <div className="ms-progress">
                        <div className="ms-bar-track"><div className="ms-bar-fill" style={{ width: `${(done / total) * 100}%` }} /></div>
                        <span>{done}/{total}</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
