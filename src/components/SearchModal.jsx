import { useState, useRef, useEffect } from 'react';
import { Search, X } from 'lucide-react';
import HealthBadge from './HealthBadge';

export default function SearchModal({ accounts, onSelect, onClose }) {
  const [query, setQuery] = useState('');
  const [idx, setIdx] = useState(0);
  const inputRef = useRef();

  useEffect(() => { inputRef.current?.focus(); }, []);

  const filtered = accounts.filter(a =>
    a.name.toLowerCase().includes(query.toLowerCase()) ||
    a.tier.toLowerCase().includes(query.toLowerCase()) ||
    a.industry.toLowerCase().includes(query.toLowerCase()) ||
    a.stage.toLowerCase().includes(query.toLowerCase())
  ).slice(0, 12);

  function handleKey(e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); setIdx(i => Math.min(i + 1, filtered.length - 1)); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setIdx(i => Math.max(i - 1, 0)); }
    if (e.key === 'Enter' && filtered[idx]) { onSelect(filtered[idx]); }
    if (e.key === 'Escape') { onClose(); }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="search-modal" onClick={e => e.stopPropagation()}>
        <div className="search-input-wrap">
          <Search size={16} />
          <input
            ref={inputRef}
            value={query}
            onChange={e => { setQuery(e.target.value); setIdx(0); }}
            onKeyDown={handleKey}
            placeholder="Search by name, tier, industry, stage..."
          />
          <button className="icon-btn" onClick={onClose}><X size={16} /></button>
        </div>
        <div className="search-results">
          {filtered.map((a, i) => (
            <button
              key={a.id}
              className={`search-result ${i === idx ? 'focused' : ''}`}
              onClick={() => onSelect(a)}
              onMouseEnter={() => setIdx(i)}
            >
              <div className="sr-name">{a.name}</div>
              <div className="sr-meta">
                <span>{a.tier}</span>
                <span>{a.stage}</span>
                <HealthBadge score={a.healthScore} size="sm" />
              </div>
            </button>
          ))}
          {filtered.length === 0 && <div className="empty-state">No accounts match "{query}"</div>}
        </div>
      </div>
    </div>
  );
}
