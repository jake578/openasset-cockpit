import { useState } from 'react';
import { Copy, Mail } from 'lucide-react';
import toast from 'react-hot-toast';
import HealthBadge from '../components/HealthBadge';
import { accounts } from '../data/accounts';

export default function AccountsView({ onSelectAccount }) {
  const [sort, setSort] = useState('healthScore');
  const [dir, setDir] = useState('asc');
  const [tierFilter, setTierFilter] = useState('all');
  const [stageFilter, setStageFilter] = useState('all');

  function toggleSort(col) {
    if (sort === col) setDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSort(col); setDir('asc'); }
  }

  const filtered = accounts
    .filter(a => tierFilter === 'all' || a.tier === tierFilter)
    .filter(a => stageFilter === 'all' || a.stage === stageFilter)
    .sort((a, b) => {
      const av = a[sort], bv = b[sort];
      const cmp = typeof av === 'string' ? av.localeCompare(bv) : av - bv;
      return dir === 'asc' ? cmp : -cmp;
    });

  function copyAll() {
    const text = filtered.map(a => `${a.name}\t${a.tier}\t${a.healthScore}\t${a.stage}\t${a.activeUsers}/${a.totalUsers}\t$${(a.arr/1000).toFixed(0)}K`).join('\n');
    navigator.clipboard.writeText(`Name\tTier\tHealth\tStage\tActive Users\tARR\n${text}`);
    toast.success(`${filtered.length} accounts copied`);
  }

  const SortHeader = ({ col, children }) => (
    <th onClick={() => toggleSort(col)} className="sortable">
      {children} {sort === col ? (dir === 'asc' ? '↑' : '↓') : ''}
    </th>
  );

  return (
    <div className="view">
      <div className="view-header">
        <div>
          <h1>Account View</h1>
          <p className="view-sub">Simple CS view across your book ({filtered.length} accounts)</p>
        </div>
        <div className="header-actions">
          <button className="btn-secondary" onClick={copyAll}><Copy size={14} /> Copy All</button>
        </div>
      </div>

      <div className="filter-bar">
        <div className="filter-group">
          <label>Tier:</label>
          {['all', 'Enterprise', 'Mid-Market', 'SMB'].map(t => (
            <button key={t} className={`filter-btn ${tierFilter === t ? 'active' : ''}`} onClick={() => setTierFilter(t)}>
              {t === 'all' ? 'All' : t}
            </button>
          ))}
        </div>
        <div className="filter-group">
          <label>Stage:</label>
          {['all', 'Onboarding', 'Adoption', 'Growth', 'Renewal'].map(s => (
            <button key={s} className={`filter-btn ${stageFilter === s ? 'active' : ''}`} onClick={() => setStageFilter(s)}>
              {s === 'all' ? 'All' : s}
            </button>
          ))}
        </div>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <SortHeader col="name">Account</SortHeader>
              <SortHeader col="tier">Tier</SortHeader>
              <SortHeader col="healthScore">Health</SortHeader>
              <SortHeader col="stage">Stage</SortHeader>
              <SortHeader col="activeUsers">Active Users</SortHeader>
              <SortHeader col="usageTrend">Usage Trend</SortHeader>
              <SortHeader col="openTickets">Tickets</SortHeader>
              <SortHeader col="arr">ARR</SortHeader>
              <SortHeader col="lastContact">Last Contact</SortHeader>
            </tr>
          </thead>
          <tbody>
            {filtered.map(a => (
              <tr key={a.id} className="clickable-row" onClick={() => onSelectAccount(a)}>
                <td className="account-name">{a.name}</td>
                <td><span className="badge tier">{a.tier}</span></td>
                <td><HealthBadge score={a.healthScore} size="sm" /></td>
                <td><span className="stage-badge">{a.stage}</span></td>
                <td>{a.activeUsers}/{a.totalUsers} ({Math.round(a.activeUsers / a.totalUsers * 100)}%)</td>
                <td className={a.usageTrend < 0 ? 'text-red' : 'text-green'}>{a.usageTrend > 0 ? '+' : ''}{a.usageTrend}%</td>
                <td className={a.openTickets > 3 ? 'text-red' : ''}>{a.openTickets}</td>
                <td>${(a.arr / 1000).toFixed(0)}K</td>
                <td>{a.lastContact}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
