import { useState } from 'react';
import api from '../api/axios';

export default function JoinServerModal({ onClose, onJoined }) {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = async () => {
    if (!code.trim()) return setError('Invite code is required');
    setLoading(true);
    try {
      const { data } = await api.post(`/servers/join/${code.trim().toUpperCase()}`);
      onJoined(data.server);
    } catch (err) {
      setError(err.response?.data?.error || 'Invalid invite code');
    } finally { setLoading(false); }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <h3>Join a Server</h3>
        <div className="modal-sub">Enter the 6-character invite code to join a server.</div>
        {error && <div className="alert error">{error}</div>}

        <div className="form-group">
          <label>Invite Code</label>
          <input
            value={code}
            onChange={e => setCode(e.target.value.toUpperCase())}
            placeholder="e.g. AB12CD"
            maxLength={6}
            autoFocus
            onKeyDown={e => e.key === 'Enter' && submit()}
            style={{ fontFamily: 'monospace', letterSpacing: 4, fontSize: 20, textAlign: 'center' }}
          />
        </div>

        <div className="modal-actions">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={submit} disabled={loading}>{loading ? 'Joining...' : 'Join Server'}</button>
        </div>
      </div>
    </div>
  );
}
