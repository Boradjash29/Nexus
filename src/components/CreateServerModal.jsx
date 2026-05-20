import { useState } from 'react';
import api from '../api/axios';

const ICONS = ['🌐','🎮','🎵','📚','💻','🎨','🚀','⚽','🍕','🌈'];

export default function CreateServerModal({ onClose, onCreated }) {
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('🌐');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = async () => {
    if (!name.trim()) return setError('Server name is required');
    setLoading(true);
    try {
      const { data } = await api.post('/servers', { name, icon });
      onCreated(data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create server');
    } finally { setLoading(false); }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <h3>Create a Server</h3>
        <div className="modal-sub">Give your server a name and icon.</div>
        {error && <div className="alert error">{error}</div>}

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
          {ICONS.map(ic => (
            <span
              key={ic}
              onClick={() => setIcon(ic)}
              style={{
                fontSize: 24, cursor: 'pointer', padding: 6, borderRadius: 8,
                background: icon === ic ? 'var(--c-accent)' : 'var(--c-bg-3)',
                transition: '0.15s'
              }}
            >{ic}</span>
          ))}
        </div>

        <div className="form-group">
          <label>Server Name</label>
          <input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. My Cool Server" onKeyDown={e => e.key === 'Enter' && submit()} autoFocus />
        </div>

        <div className="modal-actions">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={submit} disabled={loading}>{loading ? 'Creating...' : 'Create Server'}</button>
        </div>
      </div>
    </div>
  );
}
