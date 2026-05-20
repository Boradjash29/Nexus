import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const STATUS_OPTIONS = [
  { value: 'online',  label: 'Online',         color: '#3ba55c', dot: '🟢' },
  { value: 'idle',    label: 'Idle',            color: '#faa61a', dot: '🌙' },
  { value: 'dnd',     label: 'Do Not Disturb', color: '#ed4245', dot: '⛔' },
  { value: 'offline', label: 'Invisible',       color: '#747f8d', dot: '⚫' },
];

export default function ServerRail({ servers, activeServerId, onSelectServer, onSelectHome, onCreateServer, onJoinServer }) {
  const { user, logout, updateUser } = useAuth();
  const { socket } = useSocket();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const nav = useNavigate();

  const handleLogout = () => {
    logout();
    nav('/');
  };

  const setStatus = (status) => {
    if (socket) socket.emit('set_status', { status });
    updateUser({ status });
    setShowUserMenu(false);
  };

  const currentStatus = STATUS_OPTIONS.find(s => s.value === (user?.status || 'online')) || STATUS_OPTIONS[0];

  return (
    <div className="server-rail">

      {/* DM Home */}
      <div
        className={`rail-icon ${!activeServerId ? 'active' : ''}`}
        onClick={onSelectHome}
        title="Direct Messages"
      >
        💬
      </div>
      <div className="rail-divider" />

      {/* Server Icons */}
      {servers.map(srv => (
        <div
          key={srv._id}
          className={`rail-icon ${activeServerId === srv._id ? 'active' : ''}`}
          onClick={() => onSelectServer(srv._id)}
          title={srv.name}
        >
          <span>{srv.icon}</span>
        </div>
      ))}

      <div className="rail-divider" />

      {/* Add / Join */}
      <div className="rail-icon rail-action" onClick={onCreateServer} title="Create Server">＋</div>
      <div className="rail-icon rail-action" onClick={onJoinServer} title="Join via Invite Code" style={{ fontSize: 18 }}>🔗</div>

      {/* ── USER PANEL at bottom ── */}
      <div className="rail-user-panel" style={{ marginTop: 'auto', width: '100%', position: 'relative' }}>
        {showUserMenu && (
          <div className="rail-user-menu">
            <div className="rail-user-menu-header">
              <div className="rail-menu-avatar" style={{ background: user?.avatarColor }}>{user?.initials}</div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--c-text-0)' }}>{user?.username}</div>
                <div style={{ fontSize: 11, color: currentStatus.color, fontWeight: 600 }}>{currentStatus.label}</div>
              </div>
            </div>
            <div className="rail-user-menu-divider" />
            <div className="rail-user-menu-section-label">Set Status</div>
            {STATUS_OPTIONS.map(s => (
              <div
                key={s.value}
                className={`rail-user-menu-item ${user?.status === s.value ? 'active-status' : ''}`}
                onClick={() => setStatus(s.value)}
              >
                <span className="status-icon" style={{ background: s.color }} />
                <span>{s.label}</span>
                {user?.status === s.value && <span style={{ marginLeft: 'auto', color: s.color }}>✓</span>}
              </div>
            ))}
            <div className="rail-user-menu-divider" />
            <div className="rail-user-menu-item danger" onClick={handleLogout}>
              <span>🚪</span>
              <span>Logout</span>
            </div>
          </div>
        )}

        {/* User Avatar Button */}
        <div
          className="rail-user-btn"
          onClick={() => setShowUserMenu(v => !v)}
          title={`${user?.username} · ${currentStatus.label} — Click for settings`}
        >
          <div className="rail-user-avatar" style={{ background: user?.avatarColor }}>
            {user?.initials}
            <span className="rail-status-dot" style={{ background: currentStatus.color }} />
          </div>
          <div className="rail-user-info">
            <div className="rail-username">{user?.username}</div>
            <div className="rail-user-status" style={{ color: currentStatus.color }}>{currentStatus.label}</div>
          </div>
          <div className="rail-menu-caret">⋯</div>
        </div>
      </div>

    </div>
  );
}
