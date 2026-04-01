import { LayoutDashboard, AlertTriangle, Users, Milestone, Headphones, BarChart3, Lightbulb, Search, Keyboard } from 'lucide-react';

const navItems = [
  { id: 'priority', label: 'Priority View', icon: LayoutDashboard, shortcut: '1' },
  { id: 'risk', label: 'Risk Signals', icon: AlertTriangle, shortcut: '2' },
  { id: 'accounts', label: 'Account View', icon: Users, shortcut: '3' },
  { id: 'lifecycle', label: 'Lifecycle', icon: Milestone, shortcut: '4' },
  { id: 'support', label: 'Support', icon: Headphones, shortcut: '5' },
  { id: 'usage', label: 'Usage & Engagement', icon: BarChart3, shortcut: '6' },
  { id: 'actions', label: 'Recommended Actions', icon: Lightbulb, shortcut: '7' },
];

export default function Sidebar({ activeView, onViewChange, onSearchFocus }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-logo">
          <div className="logo-icon">OA</div>
          <div>
            <div className="logo-title">OpenAsset</div>
            <div className="logo-subtitle">CSM Cockpit</div>
          </div>
        </div>
      </div>
      <button className="sidebar-search" onClick={onSearchFocus}>
        <Search size={14} />
        <span>Search accounts...</span>
        <kbd>/</kbd>
      </button>
      <nav className="sidebar-nav">
        {navItems.map(item => (
          <button
            key={item.id}
            className={`nav-item ${activeView === item.id ? 'active' : ''}`}
            onClick={() => onViewChange(item.id)}
          >
            <item.icon size={16} />
            <span>{item.label}</span>
            <kbd>{item.shortcut}</kbd>
          </button>
        ))}
      </nav>
      <div className="sidebar-footer">
        <button className="kbd-hint" onClick={() => document.dispatchEvent(new CustomEvent('show-shortcuts'))}>
          <Keyboard size={14} />
          <span>Keyboard shortcuts</span>
          <kbd>?</kbd>
        </button>
      </div>
    </aside>
  );
}
