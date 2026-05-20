import { useState } from 'react';
import api from '../api/axios';

const ICONS = ['🌐','🎮','🎵','📚','💻','🎨','🚀','⚽','🍕','🌈'];

export default function ServerSettingsModal({ server, currentUser, onClose, onUpdated, onDeleted, onLeft, onChannelCreated, onChannelDeleted, channels }) {
  const [tab, setTab] = useState('overview');
  const [name, setName] = useState(server.name);
  const [icon, setIcon] = useState(server.icon);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState(null);

  const isOwner = server.owner === currentUser._id || server.members?.find(m => m.user?._id === currentUser._id)?.role === 'owner';

  const save = async () => {
    setLoading(true);
    try {
      const { data } = await api.patch(`/servers/${server._id}`, { name, icon });
      onUpdated(data);
      setMsg({ type: 'success', text: 'Server updated!' });
    } catch (err) { setMsg({ type: 'error', text: err.response?.data?.error || 'Failed' }); }
    finally { setLoading(false); }
  };

  const deleteServer = async () => {
    if (!confirm(`Are you sure you want to delete "${server.name}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/servers/${server._id}`);
      onDeleted();
    } catch (err) { alert(err.response?.data?.error || 'Failed'); }
  };

  const leaveServer = async () => {
    if (!confirm('Leave this server?')) return;
    try {
      await api.delete(`/servers/${server._id}/leave`);
      onLeft();
    } catch (err) { alert(err.response?.data?.error || 'Failed'); }
  };

  const copyInvite = () => {
    navigator.clipboard.writeText(server.inviteCode);
    setMsg({ type: 'success', text: 'Invite code copied!' });
    setTimeout(() => setMsg(null), 2000);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" style={{ width: 560, maxWidth: '95vw', maxHeight: '80vh', overflow: 'auto' }} onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', gap: 16 }}>
          {/* Nav */}
          <div style={{ minWidth: 140 }}>
            <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, color: 'var(--c-text-2)', marginBottom: 8 }}>Settings</div>
            {['overview', 'members', 'invites'].map(t => (
              <div key={t} className={`settings-nav-item ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
                {t.charAt(0).toUpperCase() + t.slice(1)}
              </div>
            ))}
            <div style={{ borderTop: '1px solid var(--c-border)', margin: '12px 0' }} />
            {isOwner ? (
              <div className="settings-nav-item" onClick={deleteServer} style={{ color: 'var(--c-danger)' }}>Delete Server</div>
            ) : (
              <div className="settings-nav-item" onClick={leaveServer} style={{ color: 'var(--c-danger)' }}>Leave Server</div>
            )}
          </div>

          {/* Content */}
          <div style={{ flex: 1 }}>
            {tab === 'overview' && (
              <>
                <h3 style={{ marginBottom: 16 }}>Server Overview</h3>
                {msg && <div className={`alert ${msg.type}`}>{msg.text}</div>}

                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
                  {ICONS.map(ic => (
                    <span key={ic} onClick={() => setIcon(ic)} style={{ fontSize: 22, cursor: 'pointer', padding: 6, borderRadius: 8, background: icon === ic ? 'var(--c-accent)' : 'var(--c-bg-3)', transition: '0.15s' }}>{ic}</span>
                  ))}
                </div>
                <div className="form-group">
                  <label>Server Name</label>
                  <input value={name} onChange={e => setName(e.target.value)} />
                </div>
                <button className="btn btn-primary" onClick={save} disabled={loading}>{loading ? 'Saving...' : 'Save Changes'}</button>
              </>
            )}

            {tab === 'members' && (
              <>
                <h3 style={{ marginBottom: 16 }}>Members ({server.members?.length})</h3>
                {server.members?.map(m => {
                  const u = m.user;
                  return (
                    <div key={u?._id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0', borderBottom: '1px solid var(--c-border)' }}>
                      <div style={{ width: 32, height: 32, borderRadius: '50%', background: u?.avatarColor, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: 'white' }}>{u?.initials}</div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--c-text-0)' }}>{u?.username}</div>
                        <div style={{ fontSize: 11, color: 'var(--c-text-2)', textTransform: 'capitalize' }}>{m.role}</div>
                      </div>
                    </div>
                  );
                })}
              </>
            )}

            {tab === 'invites' && (
              <>
                <h3 style={{ marginBottom: 16 }}>Invite People</h3>
                <p style={{ fontSize: 14, color: 'var(--c-text-2)', marginBottom: 16 }}>Share this code with people to let them join your server.</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'var(--c-bg-3)', borderRadius: 8, padding: '12px 16px', marginBottom: 12 }}>
                  <span style={{ fontFamily: 'monospace', fontSize: 24, letterSpacing: 6, color: 'var(--c-accent)', flex: 1 }}>{server.inviteCode}</span>
                  <button className="btn btn-primary" onClick={copyInvite}>Copy</button>
                </div>
                {msg && <div className={`alert ${msg.type}`}>{msg.text}</div>}
              </>
            )}
          </div>
        </div>

        <div style={{ marginTop: 24, textAlign: 'right' }}>
          <button className="btn btn-secondary" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}
