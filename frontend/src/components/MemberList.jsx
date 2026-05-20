const ROLE_ORDER = { owner: 0, admin: 1, member: 2 };
const ROLE_LABEL = { owner: '👑 Owner', admin: '🛡️ Admin', member: 'Member' };
const ROLE_CLASS = { owner: 'owner', admin: 'admin', member: 'member' };

export default function MemberList({ members, currentUserId, onClickMember }) {
  const sorted = [...members].sort((a, b) => ROLE_ORDER[a.role] - ROLE_ORDER[b.role]);

  const groups = [
    { label: 'Owner', items: sorted.filter(m => m.role === 'owner') },
    { label: 'Admins', items: sorted.filter(m => m.role === 'admin') },
    { label: 'Online', items: sorted.filter(m => m.role === 'member' && m.user?.status !== 'offline') },
    { label: 'Offline', items: sorted.filter(m => m.role === 'member' && m.user?.status === 'offline') },
  ].filter(g => g.items.length > 0);

  return (
    <div className="member-list">
      {groups.map(group => (
        <div key={group.label} style={{ marginBottom: 16 }}>
          <div className="member-section-title">{group.label} — {group.items.length}</div>
          {group.items.map(m => {
            const u = m.user;
            const isMe = u?._id === currentUserId;
            return (
              <div
                key={u?._id}
                className="member-item"
                onClick={() => !isMe && onClickMember(u?._id)}
                title={isMe ? 'You' : `Open DM with ${u?.username}`}
                style={{ opacity: u?.status === 'offline' ? 0.5 : 1 }}
              >
                <div className="member-avatar">
                  <div className="avatar-img" style={{ background: u?.avatarColor }}>{u?.initials}</div>
                  <span className={`status-dot ${u?.status || 'offline'}`} />
                </div>
                <div className="member-info">
                  <div className="name">{u?.username}{isMe ? ' (you)' : ''}</div>
                  <div className={`role-badge ${ROLE_CLASS[m.role]}`}>{ROLE_LABEL[m.role]}</div>
                </div>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
