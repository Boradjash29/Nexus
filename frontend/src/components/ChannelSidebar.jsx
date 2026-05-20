import { useState } from 'react';
import api from '../api/axios';
import CreateChannelModal from './CreateChannelModal';

export default function ChannelSidebar({ server, channels, activeChannelId, onSelectChannel, dms, activeDmId, onSelectDM, onChannelCreated, onChannelDeleted, showDMs, unread, onSettingsClick }) {
  const isOwnerOrAdmin = server?.members?.some(m => m.user?._id === server?.owner?._id || ['owner','admin'].includes(m.role));

  const [showCreateChannel, setShowCreateChannel] = useState(false);

  const createChannel = () => {
    setShowCreateChannel(true);
  };

  const handleChannelCreated = (newChannel) => {
    setShowCreateChannel(false);
    onChannelCreated(newChannel);
  };

  const deleteChannel = async (e, channelId) => {
    e.stopPropagation();
    if (!confirm('Delete this channel?')) return;
    try {
      await api.delete(`/channels/${channelId}`);
      onChannelDeleted(channelId);
    } catch (err) { alert(err.response?.data?.error || 'Failed'); }
  };

  if (showDMs) {
    return (
      <div className="channel-sidebar">
        <div className="channel-sidebar-header">Direct Messages</div>
        <div className="channel-section" style={{ flex: 1, overflowY: 'auto' }}>
          {dms.map(dm => {
            const other = dm.participants?.find(p => p._id !== dm.participants?.[0]?._id) || dm.participants?.[0];
            return (
              <div key={dm._id} className={`dm-item ${activeDmId === dm._id ? 'active' : ''}`} onClick={() => onSelectDM(dm)}>
                <div className="member-avatar">
                  <div className="avatar-img" style={{ background: other?.avatarColor, width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: 'white' }}>
                    {other?.initials}
                  </div>
                  <span className={`status-dot ${other?.status || 'offline'}`} />
                </div>
                <span style={{ fontSize: 14, fontWeight: 500, color: 'var(--c-text-1)' }}>{other?.username}</span>
              </div>
            );
          })}
          {dms.length === 0 && <div style={{ padding: '12px 8px', fontSize: 13, color: 'var(--c-text-3)' }}>No DMs yet. Click a member in a server to start!</div>}
        </div>
      </div>
    );
  }

  if (!server) return <div className="channel-sidebar" />;

  return (
    <div className="channel-sidebar">
      <div className="channel-sidebar-header" onClick={onSettingsClick} title="Server Settings">
        <span className="truncate">{server.icon} {server.name}</span>
        <span style={{ fontSize: 16, color: 'var(--c-text-2)' }}>⚙️</span>
      </div>

      <div className="channel-section" style={{ flex: 1, overflowY: 'auto' }}>
        <div className="channel-section-title">
          <span>Channels</span>
          <button onClick={createChannel} title="Add Channel">＋</button>
        </div>
        {channels.map(ch => (
          <div key={ch._id} className={`channel-item ${activeChannelId === ch._id ? 'active' : ''}`} onClick={() => onSelectChannel(ch._id)}>
            <span className="channel-hash">#</span>
            <span className="channel-name truncate">{ch.name}</span>
            {unread[ch._id] > 0 && <span className="unread-badge">{unread[ch._id]}</span>}
            <span
              onClick={(e) => deleteChannel(e, ch._id)}
              style={{ marginLeft: 4, opacity: 0, fontSize: 14, cursor: 'pointer', color: 'var(--c-text-3)' }}
              onMouseEnter={e => e.target.style.opacity = 1}
              onMouseLeave={e => e.target.style.opacity = 0}
              title="Delete channel"
            >✕</span>
          </div>
        ))}
      </div>
      
      {showCreateChannel && (
        <CreateChannelModal
          serverId={server._id}
          onClose={() => setShowCreateChannel(false)}
          onCreated={handleChannelCreated}
        />
      )}
    </div>
  );
}
