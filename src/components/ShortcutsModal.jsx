import { X } from 'lucide-react';

const shortcuts = [
  { key: '/', desc: 'Search accounts' },
  { key: '1-7', desc: 'Switch views' },
  { key: 'Esc', desc: 'Close panels' },
  { key: '?', desc: 'Show shortcuts' },
];

export default function ShortcutsModal({ onClose }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="shortcuts-modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Keyboard Shortcuts</h3>
          <button className="icon-btn" onClick={onClose}><X size={16} /></button>
        </div>
        <div className="shortcut-list">
          {shortcuts.map(s => (
            <div key={s.key} className="shortcut-row">
              <kbd>{s.key}</kbd>
              <span>{s.desc}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
