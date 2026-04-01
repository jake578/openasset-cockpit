import { useState } from 'react';
import { BarChart3, TrendingUp, TrendingDown } from 'lucide-react';
import HealthBadge from '../components/HealthBadge';
import MetricCard from '../components/MetricCard';
import { accounts } from '../data/accounts';

export default function UsageView({ onSelectAccount }) {
  const [sortBy, setSortBy] = useState('usageTrend');
  const [dir, setDir] = useState('asc');

  const totalActiveUsers = accounts.reduce((s, a) => s + a.activeUsers, 0);
  const totalUsers = accounts.reduce((s, a) => s + a.totalUsers, 0);
  const avgActivation = Math.round(totalActiveUsers / totalUsers * 100);
  const avgUsageTrend = Math.round(accounts.reduce((s, a) => s + a.usageTrend, 0) / accounts.length);
  const declining = accounts.filter(a => a.usageTrend < -5).length;
  const lowAdoption = accounts.filter(a => a.activeUsers / a.totalUsers < 0.3).length;

  function toggleSort(col) {
    if (sortBy === col) setDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortBy(col); setDir('asc'); }
  }

  const sorted = [...accounts].sort((a, b) => {
    const av = sortBy === 'activation' ? a.activeUsers / a.totalUsers : a[sortBy];
    const bv = sortBy === 'activation' ? b.activeUsers / b.totalUsers : b[sortBy];
    return dir === 'asc' ? av - bv : bv - av;
  });

  const SortHeader = ({ col, children }) => (
    <th onClick={() => toggleSort(col)} className="sortable">
      {children} {sortBy === col ? (dir === 'asc' ? '↑' : '↓') : ''}
    </th>
  );

  return (
    <div className="view">
      <div className="view-header">
        <h1>Usage & Engagement</h1>
        <p className="view-sub">Active users, feature adoption, trends & anomalies</p>
      </div>

      <div className="metrics-row">
        <MetricCard label="Total Active Users" value={totalActiveUsers} sub={`of ${totalUsers} provisioned`} />
        <MetricCard label="Avg Activation" value={`${avgActivation}%`} trend={avgUsageTrend} />
        <MetricCard label="Declining Usage" value={declining} sub="accounts trending down" />
        <MetricCard label="Low Adoption" value={lowAdoption} sub="< 30% activation" />
      </div>

      {/* Feature adoption overview */}
      <div className="section">
        <h2>Feature Adoption (avg across book)</h2>
        <div className="feature-overview">
          {['search', 'tagging', 'sharing', 'integrations', 'reporting', 'bulkUpload'].map(feat => {
            const avg = Math.round(accounts.reduce((s, a) => s + a.featureAdoption[feat], 0) / accounts.length);
            return (
              <div key={feat} className="feature-overview-item">
                <div className="feature-label">{feat}</div>
                <div className="feature-bar-track lg">
                  <div className="feature-bar-fill" style={{ width: `${avg}%`, background: avg > 60 ? 'var(--green)' : avg > 30 ? 'var(--amber)' : 'var(--red)' }} />
                </div>
                <span className="feature-pct">{avg}%</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="section">
        <h2>Account Usage Detail</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Account</th>
                <th>Tier</th>
                <SortHeader col="activation">Activation</SortHeader>
                <SortHeader col="usageTrend">Usage Trend</SortHeader>
                <SortHeader col="engagementDelta">Engagement</SortHeader>
                <SortHeader col="sentimentScore">Sentiment</SortHeader>
                <th>Top Feature</th>
                <th>Lowest Feature</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map(a => {
                const features = Object.entries(a.featureAdoption);
                const top = features.sort((x, y) => y[1] - x[1])[0];
                const low = features.sort((x, y) => x[1] - y[1])[0];
                return (
                  <tr key={a.id} className="clickable-row" onClick={() => onSelectAccount(a)}>
                    <td className="account-name">{a.name}</td>
                    <td><span className="badge tier">{a.tier}</span></td>
                    <td>
                      <div className="inline-bar">
                        <div className="inline-bar-fill" style={{ width: `${Math.round(a.activeUsers / a.totalUsers * 100)}%` }} />
                        <span>{Math.round(a.activeUsers / a.totalUsers * 100)}%</span>
                      </div>
                    </td>
                    <td className={a.usageTrend < -5 ? 'text-red' : a.usageTrend > 5 ? 'text-green' : ''}>
                      {a.usageTrend > 0 ? '+' : ''}{a.usageTrend}%
                    </td>
                    <td className={a.engagementDelta < -10 ? 'text-red' : a.engagementDelta > 5 ? 'text-green' : ''}>
                      {a.engagementDelta > 0 ? '+' : ''}{a.engagementDelta}%
                    </td>
                    <td>
                      <span className={`sentiment ${a.sentimentScore > 70 ? 'good' : a.sentimentScore < 40 ? 'bad' : 'mid'}`}>
                        {a.sentimentScore}
                      </span>
                    </td>
                    <td><span className="feature-chip">{top[0]} {top[1]}%</span></td>
                    <td><span className="feature-chip low">{low[0]} {low[1]}%</span></td>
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
