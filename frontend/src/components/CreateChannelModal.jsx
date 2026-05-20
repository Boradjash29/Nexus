import { useState } from 'react';
import api from '../api/axios';

export default function CreateChannelModal({ serverId, onClose, onCreated }) {
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = async () => {
    let channelName = name.trim();
    if (!channelName) return setError('Channel name is required');
    
    // Format channel name (lowercase, replace spaces with hyphens)
    channelName = channelName.toLowerCase().replace(/\s+/g, '-');

    setLoading(true);
    try {
      const { data } = await api.post(`/servers/${serverId}/channels`, { name: channelName });
      onCreated(data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create channel');
    } finally { setLoading(false); }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <h3>Create Text Channel</h3>
        <div className="modal-sub">in Text Channels</div>
        {error && <div className="alert error">{error}</div>}

        <div className="form-group">
          <label>CHANNEL NAME</label>
          <div style={{ display: 'flex', alignItems: 'center', background: 'var(--c-bg-3)', borderRadius: 'var(--radius-sm)', padding: '0 12px' }}>
            <span style={{ color: 'var(--c-text-3)', fontSize: '18px', marginRight: '8px' }}>#</span>
            <input 
              value={name} 
              onChange={e => setName(e.target.value)} 
              placeholder="new-channel" 
              onKeyDown={e => e.key === 'Enter' && submit()} 
              autoFocus 
              style={{ background: 'transparent', border: 'none', padding: '12px 0', width: '100%' }}
            />
          </div>
        </div>

        <div className="modal-actions">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={submit} disabled={loading}>{loading ? 'Creating...' : 'Create Channel'}</button>
        </div>
      </div>
    </div>
  );
}
