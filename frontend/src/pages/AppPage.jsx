import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import api from '../api/axios';
import ServerRail from '../components/ServerRail';
import ChannelSidebar from '../components/ChannelSidebar';
import ChatArea from '../components/ChatArea';
import MemberList from '../components/MemberList';
import DMArea from '../components/DMArea';
import ServerSettingsModal from '../components/ServerSettingsModal';
import CreateServerModal from '../components/CreateServerModal';
import JoinServerModal from '../components/JoinServerModal';

export default function AppPage() {
  const { user, logout } = useAuth();
  const { socket } = useSocket();

  const [servers, setServers] = useState([]);
  const [activeServerId, setActiveServerId] = useState(null); // null = DM home
  const [activeServer, setActiveServer] = useState(null);
  const [channels, setChannels] = useState([]);
  const [activeChannelId, setActiveChannelId] = useState(null);
  const [activeDmId, setActiveDmId] = useState(null);
  const [dms, setDms] = useState([]);
  const [unread, setUnread] = useState({}); // channelId -> count
  const [modal, setModal] = useState(null); // 'create'|'join'|'settings'

  // Load user servers on mount
  useEffect(() => {
    api.get('/servers').then(r => setServers(r.data)).catch(console.error);
    api.get('/dm').then(r => setDms(r.data)).catch(console.error);
  }, []);

  // Socket: Join rooms on connect/reconnect
  useEffect(() => {
    if (!socket) return;
    
    const joinRooms = () => {
      servers.forEach(s => socket.emit('join_server', { serverId: s._id }));
      if (activeChannelId) socket.emit('join_channel', { channelId: activeChannelId });
      if (activeDmId) socket.emit('join_dm', { dmId: activeDmId });
    };

    socket.on('connect', joinRooms);
    
    // If already connected when this runs (or when dependencies change), run it immediately
    if (socket.connected) {
      joinRooms();
    }

    return () => socket.off('connect', joinRooms);
  }, [socket, servers, activeChannelId, activeDmId]);

  // Socket: member status updates
  useEffect(() => {
    if (!socket) return;
    const handler = ({ userId, status }) => {
      setActiveServer(prev => {
        if (!prev) return prev;
        return {
          ...prev,
          members: prev.members.map(m =>
            m.user._id === userId ? { ...m, user: { ...m.user, status } } : m
          )
        };
      });
      setDms(prev => prev.map(dm => ({
        ...dm,
        participants: dm.participants?.map(p =>
          p._id === userId ? { ...p, status } : p
        ) || []
      })));
    };
    socket.on('member_status_update', handler);
    return () => socket.off('member_status_update', handler);
  }, [socket]);

  // Socket: new message notification for unread
  useEffect(() => {
    if (!socket) return;
    const handler = (msg) => {
      if (msg.channel && msg.channel !== activeChannelId) {
        setUnread(prev => ({ ...prev, [msg.channel]: (prev[msg.channel] || 0) + 1 }));
      }
    };
    socket.on('new_message', handler);
    return () => socket.off('new_message', handler);
  }, [socket, activeChannelId]);

  const selectServer = useCallback(async (serverId) => {
    setActiveServerId(serverId);
    setActiveDmId(null);
    setActiveChannelId(null);
    try {
      const { data } = await api.get(`/servers/${serverId}`);
      setActiveServer(data.server);
      setChannels(data.channels);
      if (data.channels.length > 0) selectChannel(data.channels[0]._id);
    } catch (err) { console.error(err); }
  }, []);

  const selectChannel = useCallback((channelId) => {
    setActiveChannelId(channelId);
    setActiveDmId(null);
    setUnread(prev => { const n = {...prev}; delete n[channelId]; return n; });
    if (socket) socket.emit('join_channel', { channelId });
  }, [socket]);

  const selectDM = useCallback(async (dm) => {
    setActiveDmId(dm._id);
    setActiveServerId(null);
    setActiveServer(null);
    setActiveChannelId(null);
    if (socket) socket.emit('join_dm', { dmId: dm._id });
  }, [socket]);

  const openDMWithUser = useCallback(async (userId) => {
    try {
      const { data: dm } = await api.post(`/dm/${userId}`);
      if (!dms.find(d => d._id === dm._id)) setDms(prev => [dm, ...prev]);
      selectDM(dm);
    } catch(err) { console.error(err); }
  }, [dms, selectDM]);

  const onServerCreated = (server) => {
    setServers(prev => [...prev, server]);
    selectServer(server._id);
    setModal(null);
  };
  const onServerJoined = (server) => {
    if (!servers.find(s => s._id === server._id)) setServers(prev => [...prev, server]);
    selectServer(server._id);
    setModal(null);
  };
  const onServerUpdated = (updated) => {
    setServers(prev => prev.map(s => s._id === updated._id ? updated : s));
    setActiveServer(prev => prev?._id === updated._id ? {...prev, ...updated} : prev);
  };
  const onServerDeleted = (id) => {
    setServers(prev => prev.filter(s => s._id !== id));
    if (activeServerId === id) { setActiveServerId(null); setActiveServer(null); setChannels([]); setActiveChannelId(null); }
    setModal(null);
  };
  const onChannelCreated = (ch) => setChannels(prev => [...prev, ch]);
  const onChannelDeleted = (id) => {
    setChannels(prev => prev.filter(c => c._id !== id));
    if (activeChannelId === id) setActiveChannelId(null);
  };
  const onServerLeft = (id) => {
    setServers(prev => prev.filter(s => s._id !== id));
    if (activeServerId === id) { setActiveServerId(null); setActiveServer(null); setChannels([]); setActiveChannelId(null); }
  };

  return (
    <div className="app-layout">
      <ServerRail
        servers={servers}
        activeServerId={activeServerId}
        onSelectServer={selectServer}
        onSelectHome={() => { setActiveServerId(null); setActiveServer(null); setChannels([]); setActiveChannelId(null); }}
        onCreateServer={() => setModal('create')}
        onJoinServer={() => setModal('join')}
        unread={unread}
        channels={channels}
      />

      <ChannelSidebar
        server={activeServer}
        channels={channels}
        activeChannelId={activeChannelId}
        onSelectChannel={selectChannel}
        dms={dms}
        activeDmId={activeDmId}
        onSelectDM={selectDM}
        onChannelCreated={onChannelCreated}
        onChannelDeleted={onChannelDeleted}
        showDMs={!activeServerId}
        unread={unread}
        onSettingsClick={() => setModal('settings')}
      />

      {activeDmId ? (
        <DMArea dmId={activeDmId} currentUser={user} />
      ) : activeChannelId ? (
        <>
          <ChatArea channelId={activeChannelId} channelName={channels.find(c => c._id === activeChannelId)?.name} currentUser={user} />
          <MemberList
            members={activeServer?.members || []}
            currentUserId={user._id}
            onClickMember={(userId) => openDMWithUser(userId)}
          />
        </>
      ) : (
        <div className="main-area">
          <div className="empty-state">
            <div className="emoji">{activeServer ? activeServer.icon : '💬'}</div>
            <h3>{activeServer ? activeServer.name : 'Nexus'}</h3>
            <p>{activeServer ? 'Select a channel to start chatting!' : 'Select a server or open a DM to get started.'}</p>
          </div>
        </div>
      )}

      {modal === 'create' && <CreateServerModal onClose={() => setModal(null)} onCreated={onServerCreated} />}
      {modal === 'join'   && <JoinServerModal   onClose={() => setModal(null)} onJoined={onServerJoined} />}
      {modal === 'settings' && activeServer && (
        <ServerSettingsModal
          server={activeServer}
          currentUser={user}
          onClose={() => setModal(null)}
          onUpdated={onServerUpdated}
          onDeleted={() => onServerDeleted(activeServer._id)}
          onLeft={() => onServerLeft(activeServer._id)}
          onChannelCreated={onChannelCreated}
          onChannelDeleted={onChannelDeleted}
          channels={channels}
        />
      )}
    </div>
  );
}
